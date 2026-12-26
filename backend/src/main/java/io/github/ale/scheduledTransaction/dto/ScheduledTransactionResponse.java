package io.github.ale.scheduledTransaction.dto;

import io.github.ale.scheduledTransaction.ScheduledTransaction;
import io.github.ale.transaction.TransactionType;
import io.github.ale.scheduledTransaction.ScheduleFrequency;
import io.github.ale.scheduledTransaction.ScheduleStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ScheduledTransactionResponse(
        Long id,
        String description,
        TransactionType type,
        String category,
        Long accountId,
        String accountName,
        Long destinationAccountId,
        String destinationAccountName,
        BigDecimal amount,
        ScheduleFrequency frequency,
        LocalDate startDate,
        LocalDate nextExecutionDate,
        LocalDate endDate,
        ScheduleStatus status,
        LocalDateTime createdAt
) {

    public static ScheduledTransactionResponse from(ScheduledTransaction scheduledTransaction) {
        return new ScheduledTransactionResponse(
                scheduledTransaction.getId(),
                scheduledTransaction.getDescription(),
                scheduledTransaction.getType(),
                scheduledTransaction.getCategory(),
                scheduledTransaction.getAccount().getId(),
                scheduledTransaction.getAccount().getName(),
                scheduledTransaction.getDestinationAccount() != null
                        ? scheduledTransaction.getDestinationAccount().getId()
                        : null,
                scheduledTransaction.getDestinationAccount() != null
                        ? scheduledTransaction.getDestinationAccount().getName()
                        : null,
                scheduledTransaction.getAmount(),
                scheduledTransaction.getFrequency(),
                scheduledTransaction.getStartDate(),
                scheduledTransaction.getNextExecutionDate(),
                scheduledTransaction.getEndDate(),
                scheduledTransaction.getStatus(),
                scheduledTransaction.getCreatedAt()
        );
    }
}