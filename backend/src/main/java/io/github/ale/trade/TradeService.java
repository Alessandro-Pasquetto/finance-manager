package io.github.ale.trade;

import io.github.ale.account.Account;
import io.github.ale.account.AccountRepository;
import io.github.ale.investment.Investment;
import io.github.ale.investment.InvestmentRepository;
import io.github.ale.position.PositionService;
import io.github.ale.security.AuthenticatedUserService;
import io.github.ale.trade.dto.TradeRequest;
import io.github.ale.trade.dto.TradeResponse;
import io.github.ale.transaction.Transaction;
import io.github.ale.transaction.TransactionRepository;
import io.github.ale.transaction.TransactionType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class TradeService {

    private final TradeRepository tradeRepository;
    private final InvestmentRepository investmentRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final PositionService positionService;
    private final AuthenticatedUserService authenticatedUserService;

    public TradeService(
            TradeRepository tradeRepository,
            InvestmentRepository investmentRepository,
            AccountRepository accountRepository,
            TransactionRepository transactionRepository,
            PositionService positionService,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.tradeRepository = tradeRepository;
        this.investmentRepository = investmentRepository;
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.positionService = positionService;
        this.authenticatedUserService = authenticatedUserService;
    }

    @Transactional(readOnly = true)
    public List<TradeResponse> findAll() {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        return tradeRepository.findAllByTransaction_Account_User_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(TradeResponse::from)
                .toList();
    }

    @Transactional
    public TradeResponse create(TradeRequest request) {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        Investment investment = investmentRepository.findById(request.investmentId())
                .orElseThrow(() -> new IllegalArgumentException("Investment not found"));

        Account account = accountRepository.findByIdAndUser_Id(request.accountId(), userId)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));

        BigDecimal commission = request.commission() != null
                ? request.commission()
                : BigDecimal.ZERO;

        BigDecimal subtotal = request.quantity().multiply(request.unitPrice());

        BigDecimal total = request.type() == TradeType.BUY
                ? subtotal.add(commission)
                : subtotal.subtract(commission);

        if (request.type() == TradeType.SELL && total.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Sale amount must be greater than zero");
        }

        TransactionType transactionType = request.type() == TradeType.BUY
                ? TransactionType.BUY
                : TransactionType.SELL;

        Transaction transaction = new Transaction(
                account,
                total.setScale(2, RoundingMode.HALF_UP),
                transactionType,
                request.type() == TradeType.BUY
                        ? "Purchase of " + investment.getName()
                        : "Sale of " + investment.getName(),
                "Investment",
                request.executedAt()
        );

        switch (request.type()) {
            case BUY -> account.decreaseBalance(transaction.getAmount());
            case SELL -> account.increaseBalance(transaction.getAmount());
        }

        transaction = transactionRepository.save(transaction);

        Trade trade = new Trade(
                investment,
                transaction,
                request.type(),
                request.quantity(),
                request.unitPrice(),
                null,
                commission
        );

        BigDecimal costBasis = positionService.applyTrade(trade, account);
        trade.setCostBasis(costBasis);

        trade = tradeRepository.save(trade);

        return TradeResponse.from(trade);
    }

    @Transactional
    public void delete(Long id) {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        Trade trade = tradeRepository
                .findByIdAndTransaction_Account_User_Id(id, userId)
                .orElseThrow(() -> new IllegalArgumentException("Trade not found"));

        Transaction transaction = trade.getTransaction();
        Account account = transaction.getAccount();

        positionService.reverseTrade(trade, account);

        tradeRepository.delete(trade);

        switch (trade.getType()) {
            case BUY -> account.increaseBalance(transaction.getAmount());
            case SELL -> account.decreaseBalance(transaction.getAmount());
        }

        transactionRepository.delete(transaction);
    }
}