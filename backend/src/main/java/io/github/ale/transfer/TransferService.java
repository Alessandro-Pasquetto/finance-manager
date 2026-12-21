package io.github.ale.transfer;

import io.github.ale.account.Account;
import io.github.ale.account.AccountRepository;
import io.github.ale.security.AuthenticatedUserService;
import io.github.ale.transaction.Transaction;
import io.github.ale.transaction.TransactionRepository;
import io.github.ale.transaction.TransactionType;
import io.github.ale.transaction.dto.TransactionResponse;
import io.github.ale.transfer.dto.TransferRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TransferService {
    private final TransferRepository transferRepository;
    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public TransferService(
            TransferRepository transferRepository,
            TransactionRepository transactionRepository,
            AccountRepository accountRepository,
            AuthenticatedUserService authenticatedUserService) {
        this.transferRepository = transferRepository;
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    @Transactional
    public List<TransactionResponse> createTransfer(TransferRequest request) {
        var user = authenticatedUserService.getAuthenticatedUser();

        Account sourceAccount = accountRepository
                .findByIdAndUser_Id(request.sourceAccountId(), user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Source account not found"));

        Account beneficiaryAccount = accountRepository
                .findByIdAndUser_Id(request.beneficiaryAccountId(), user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Beneficiary account not found"));

        if (sourceAccount.getId().equals(beneficiaryAccount.getId())) {
            throw new IllegalArgumentException("Source and beneficiary accounts must be different");
        }

        sourceAccount.decreaseBalance(request.amount());
        beneficiaryAccount.increaseBalance(request.amount());

        Transaction transactionFrom = new Transaction(
                sourceAccount,
                request.amount(),
                TransactionType.TRANSFER_OUT,
                request.description(),
                null,
                request.date()
        );

        Transaction transactionTo = new Transaction(
                beneficiaryAccount,
                request.amount(),
                TransactionType.TRANSFER_IN,
                request.description(),
                null,
                request.date()
        );

        transactionFrom = transactionRepository.save(transactionFrom);
        transactionTo = transactionRepository.save(transactionTo);

        Transfer transfer = new Transfer(transactionFrom, transactionTo);
        transferRepository.save(transfer);

        return List.of(
                TransactionResponse.from(transactionFrom),
                TransactionResponse.from(transactionTo)
        );
    }

    @Transactional
    public void deleteTransfer(Long transactionId) {
        var user = authenticatedUserService.getAuthenticatedUser();

        Transfer transfer = transferRepository
                .findByTransactionFrom_IdOrTransactionTo_Id(transactionId, transactionId)
                .orElseThrow(() -> new IllegalArgumentException("Transfer not found"));

        Transaction transactionFrom = transfer.getTransactionFrom();
        Transaction transactionTo = transfer.getTransactionTo();

        Account sourceAccount = accountRepository
                .findByIdAndUser_Id(transactionFrom.getAccount().getId(), user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Source account not found"));

        Account beneficiaryAccount = accountRepository
                .findByIdAndUser_Id(transactionTo.getAccount().getId(), user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Beneficiary account not found"));

        sourceAccount.increaseBalance(transactionFrom.getAmount());
        beneficiaryAccount.decreaseBalance(transactionTo.getAmount());

        transferRepository.delete(transfer);
        transactionRepository.deleteAll(List.of(transactionFrom, transactionTo));
    }
}