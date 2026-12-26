package io.github.ale.scheduledTransaction.dto;

import io.github.ale.transaction.TransactionType;
import io.github.ale.scheduledTransaction.ScheduleFrequency;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ScheduledTransactionRequest(
        @NotBlank
        @Size(max = 100)
        String description,

        @NotNull
        TransactionType type,

        @Size(max = 100)
        String category,

        @NotNull
        Long accountId,

        Long destinationAccountId,

        @NotNull
        @DecimalMin(value = "0.01")
        @Digits(integer = 15, fraction = 4)
        BigDecimal amount,

        @NotNull
        ScheduleFrequency frequency,

        @NotNull
        LocalDate startDate,

        LocalDate endDate
) {}