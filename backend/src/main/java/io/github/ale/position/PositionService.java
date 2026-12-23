package io.github.ale.position;

import io.github.ale.account.Account;
import io.github.ale.investment.Investment;
import io.github.ale.position.dto.PositionResponse;
import io.github.ale.security.AuthenticatedUserService;
import io.github.ale.trade.Trade;
import io.github.ale.trade.TradeType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class PositionService {
    private final PositionRepository positionRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public PositionService(
            PositionRepository positionRepository,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.positionRepository = positionRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    @Transactional(readOnly = true)
    public List<PositionResponse> findAll() {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        return positionRepository.findAllByAccount_User_Id(userId)
                .stream()
                .map(PositionResponse::from)
                .toList();
    }

    @Transactional
    public BigDecimal applyTrade(Trade trade, Account account) {
        Investment investment = trade.getInvestment();

        Position position = positionRepository
                .findByInvestment_IdAndAccount_Id(investment.getId(), account.getId())
                .orElse(null);

        BigDecimal costBasis = null;

        switch (trade.getType()) {
            case BUY -> {
                BigDecimal purchaseCost = trade.getQuantity()
                        .multiply(trade.getUnitPrice())
                        .add(trade.getCommission());

                if (position == null) {
                    position = new Position(
                            investment,
                            account,
                            trade.getQuantity(),
                            purchaseCost
                    );
                } else {
                    position.addQuantityAndInvestedAmount(
                            trade.getQuantity(),
                            purchaseCost
                    );
                }

                positionRepository.save(position);
            }

            case SELL -> {
                if (position == null ||
                        position.getQuantity().compareTo(trade.getQuantity()) < 0) {
                    throw new IllegalArgumentException("Insufficient investment quantity");
                }

                if (position.getQuantity().compareTo(trade.getQuantity()) == 0) {
                    costBasis = position.getInvestedAmount();
                    positionRepository.delete(position);
                } else {
                    BigDecimal averageCost = position.getInvestedAmount()
                            .divide(position.getQuantity(), 8, RoundingMode.HALF_UP);

                    costBasis = averageCost.multiply(trade.getQuantity())
                            .setScale(8, RoundingMode.HALF_UP);

                    position.subtractQuantityAndInvestedAmount(
                            trade.getQuantity(),
                            costBasis
                    );

                    positionRepository.save(position);
                }
            }
        }

        return costBasis;
    }

    @Transactional
    public void reverseTrade(Trade trade, Account account) {
        Position position = positionRepository
                .findByInvestment_IdAndAccount_Id(
                        trade.getInvestment().getId(),
                        account.getId()
                )
                .orElseThrow(() -> new IllegalStateException("Position not found"));

        switch (trade.getType()) {
            case BUY -> {
                BigDecimal investedAmount = trade.getUnitPrice()
                        .multiply(trade.getQuantity())
                        .add(trade.getCommission());

                if (position.getQuantity().compareTo(trade.getQuantity()) == 0) {
                    positionRepository.delete(position);
                } else {
                    position.subtractQuantityAndInvestedAmount(
                            trade.getQuantity(),
                            investedAmount
                    );
                }
            }

            case SELL -> position.addQuantityAndInvestedAmount(
                    trade.getQuantity(),
                    trade.getCostBasis()
            );
        }
    }
}