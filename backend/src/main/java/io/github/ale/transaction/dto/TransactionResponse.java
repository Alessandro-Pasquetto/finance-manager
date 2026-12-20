package io.github.ale.transaction.dto;

import io.github.ale.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record TransactionResponse(
        Long id,
        Long accountId,
        BigDecimal amount,
        TransactionType type,
        String description,
        String category,
        LocalDate date,
        LocalDateTime createdAt
) {
}