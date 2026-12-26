package io.github.ale.scheduledTransaction.dto;

import io.github.ale.scheduledTransaction.ScheduleStatus;
import jakarta.validation.constraints.NotNull;

public record ScheduledTransactionStatusRequest(
        @NotNull ScheduleStatus status
) {}