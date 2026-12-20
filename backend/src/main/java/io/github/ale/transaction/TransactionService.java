package io.github.ale.transaction;

import io.github.ale.account.Account;
import io.github.ale.account.AccountRepository;
import io.github.ale.security.AuthenticatedUserService;
import io.github.ale.transaction.dto.TransactionRequest;
import io.github.ale.transaction.dto.TransactionResponse;
import io.github.ale.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public TransactionService(
            TransactionRepository transactionRepository,
            AccountRepository accountRepository,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactions() {
        User user = authenticatedUserService.getAuthenticatedUser();

        return transactionRepository
                .findAllByAccount_User_IdOrderByDateDescCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getAccountTransactions(Long accountId) {
        User user = authenticatedUserService.getAuthenticatedUser();

        Account account = getAccount(accountId, user.getId());

        return transactionRepository
                .findAllByAccount_IdOrderByDateDescCreatedAtDesc(account.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TransactionResponse createTransaction(
            Long accountId,
            TransactionRequest request
    ) {
        User user = authenticatedUserService.getAuthenticatedUser();

        Account account = getAccount(accountId, user.getId());

        Transaction transaction = new Transaction(
                account,
                request.amount(),
                request.type(),
                request.description(),
                request.category(),
                request.date()
        );

        if (request.type() == TransactionType.INCOME) {
            account.increaseBalance(request.amount());
        } else {
            account.decreaseBalance(request.amount());
        }

        Transaction savedTransaction = transactionRepository.save(transaction);

        return toResponse(savedTransaction);
    }

    @Transactional
    public void deleteTransaction(Long transactionId) {
        User user = authenticatedUserService.getAuthenticatedUser();

        Transaction transaction = transactionRepository
                .findByIdAndAccount_User_Id(transactionId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Transaction not found"
                ));

        Account account = transaction.getAccount();

        if (transaction.getType() == TransactionType.INCOME) {
            account.decreaseBalance(transaction.getAmount());
        } else {
            account.increaseBalance(transaction.getAmount());
        }

        transactionRepository.delete(transaction);
    }

    private Account getAccount(Long accountId, Long userId) {
        return accountRepository.findByIdAndUser_Id(accountId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getAccount().getId(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getDescription(),
                transaction.getCategory(),
                transaction.getDate(),
                transaction.getCreatedAt()
        );
    }
}