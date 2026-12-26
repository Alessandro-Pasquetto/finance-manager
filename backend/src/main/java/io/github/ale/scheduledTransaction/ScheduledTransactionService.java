package io.github.ale.scheduledTransaction;

import io.github.ale.account.Account;
import io.github.ale.account.AccountRepository;
import io.github.ale.scheduledTransaction.dto.ScheduledTransactionRequest;
import io.github.ale.scheduledTransaction.dto.ScheduledTransactionResponse;
import io.github.ale.security.AuthenticatedUserService;
import io.github.ale.transaction.TransactionService;
import io.github.ale.transaction.TransactionType;
import io.github.ale.transaction.dto.TransactionRequest;
import io.github.ale.transaction.dto.TransactionRequestType;
import io.github.ale.transfer.TransferService;
import io.github.ale.transfer.dto.TransferRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class ScheduledTransactionService {

    private final ScheduledTransactionRepository scheduledTransactionRepository;
    private final AccountRepository accountRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final TransactionService transactionService;
    private final TransferService transferService;

    public ScheduledTransactionService(
            ScheduledTransactionRepository scheduledTransactionRepository,
            AccountRepository accountRepository,
            AuthenticatedUserService authenticatedUserService,
            TransactionService transactionService,
            TransferService transferService
    ) {
        this.scheduledTransactionRepository = scheduledTransactionRepository;
        this.accountRepository = accountRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.transactionService = transactionService;
        this.transferService = transferService;
    }

    public List<ScheduledTransactionResponse> getAll() {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        return scheduledTransactionRepository.findAllByAccount_User_Id(userId)
                .stream()
                .map(ScheduledTransactionResponse::from)
                .toList();
    }

    //todo dopo create, update e updateStatus se la data di prossima attivazione e' oggi faccio eseguire subito o faccio solo dopo prossimo login?
    public ScheduledTransactionResponse create(ScheduledTransactionRequest request) {
        validateRequest(request);

        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        Account account = findAccount(request.accountId(), userId);

        Account destinationAccount = request.type() == TransactionType.TRANSFER_OUT
                ? findAccount(request.destinationAccountId(), userId)
                : null;

        validateAccounts(request.type(), account, destinationAccount);

        ScheduledTransaction scheduledTransaction = new ScheduledTransaction(
                request.description().trim(),
                request.type(),
                request.category(),
                account,
                destinationAccount,
                request.amount(),
                request.frequency(),
                request.startDate(),
                request.endDate()
        );

        ScheduledTransaction savedTransaction = scheduledTransactionRepository.save(scheduledTransaction);

        return ScheduledTransactionResponse.from(savedTransaction);
    }

    public ScheduledTransactionResponse update(
            Long id,
            ScheduledTransactionRequest request
    ) {
        validateRequest(request);

        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        ScheduledTransaction scheduledTransaction = findScheduledTransaction(id, userId);

        Account account = findAccount(request.accountId(), userId);

        Account destinationAccount = request.type() == TransactionType.TRANSFER_OUT
                ? findAccount(request.destinationAccountId(), userId)
                : null;

        validateAccounts(request.type(), account, destinationAccount);

        scheduledTransaction.update(
                request.description().trim(),
                request.type(),
                request.category(),
                account,
                destinationAccount,
                request.amount(),
                request.frequency(),
                request.startDate(),
                request.endDate()
        );

        ScheduledTransaction updatedTransaction = scheduledTransactionRepository.save(scheduledTransaction);

        return ScheduledTransactionResponse.from(updatedTransaction);
    }

    public ScheduledTransactionResponse updateStatus(
            Long id,
            ScheduleStatus status
    ) {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        ScheduledTransaction scheduledTransaction = findScheduledTransaction(id, userId);

        scheduledTransaction.setStatus(status);

        ScheduledTransaction updatedTransaction = scheduledTransactionRepository.save(scheduledTransaction);

        return ScheduledTransactionResponse.from(updatedTransaction);
    }

    public void delete(Long id) {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();

        ScheduledTransaction scheduledTransaction = findScheduledTransaction(id, userId);

        scheduledTransactionRepository.delete(scheduledTransaction);
    }

    @Transactional
    public void executeDueScheduledTransactions() {
        Long userId = authenticatedUserService.getAuthenticatedUser().getId();
        LocalDate today = LocalDate.now();

        List<ScheduledTransaction> scheduledTransactions =
                scheduledTransactionRepository
                        .findAllByAccount_User_IdAndStatusAndNextExecutionDateLessThanEqual(
                                userId,
                                ScheduleStatus.ACTIVE,
                                today
                        );

        for (ScheduledTransaction scheduledTransaction : scheduledTransactions) {

            while (!scheduledTransaction.getNextExecutionDate().isAfter(today)) {

                LocalDate executionDate = scheduledTransaction.getNextExecutionDate();

                if (scheduledTransaction.getEndDate() != null
                        && executionDate.isAfter(scheduledTransaction.getEndDate())) {
                    break;
                }

                if (scheduledTransaction.getType() == TransactionType.TRANSFER_OUT) {
                    transferService.create(
                            new TransferRequest(
                                    scheduledTransaction.getAccount().getId(),
                                    scheduledTransaction.getDestinationAccount().getId(),
                                    scheduledTransaction.getAmount(),
                                    scheduledTransaction.getDescription(),
                                    executionDate
                            )
                    );

                } else {
                    transactionService.create(
                            scheduledTransaction.getAccount().getId(),
                            new TransactionRequest(
                                    scheduledTransaction.getAmount(),
                                    TransactionRequestType.valueOf(
                                            scheduledTransaction.getType().name()
                                    ),
                                    scheduledTransaction.getDescription(),
                                    scheduledTransaction.getCategory(),
                                    executionDate
                            )
                    );
                }

                scheduledTransaction.advanceNextExecutionDate();
            }
        }

        scheduledTransactionRepository.saveAll(scheduledTransactions);
    }

    private ScheduledTransaction findScheduledTransaction(Long id, Long userId) {
        return scheduledTransactionRepository.findByIdAndAccount_User_Id(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Scheduled transaction not found"
                ));
    }

    private Account findAccount(Long accountId, Long userId) {
        if (accountId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Account is required"
            );
        }

        return accountRepository.findByIdAndUser_Id(accountId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));
    }

    private void validateRequest(ScheduledTransactionRequest request) {
        if (request.type() == TransactionType.TRANSFER_OUT) {

            if (request.destinationAccountId() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Destination account is required for transfers"
                );
            }

        } else if (request.category() == null || request.category().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category is required"
            );
        }

        if (request.endDate() != null
                && request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be before start date"
            );
        }
    }

    private void validateAccounts(
            TransactionType type,
            Account account,
            Account destinationAccount
    ) {
        if (type == TransactionType.TRANSFER_OUT
                && account.getId().equals(destinationAccount.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Source and destination accounts must be different"
            );
        }
    }
}