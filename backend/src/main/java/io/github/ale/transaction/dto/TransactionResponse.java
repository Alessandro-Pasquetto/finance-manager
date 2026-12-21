package io.github.ale.transaction.dto;

import io.github.ale.transaction.Transaction;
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
    public static TransactionResponse from(Transaction transaction) {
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