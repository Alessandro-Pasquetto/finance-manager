package io.github.ale.transaction.dto;

import io.github.ale.transaction.TransactionType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequest(

        @NotNull
        @DecimalMin("0.01")
        @Digits(integer = 17, fraction = 2)
        BigDecimal amount,

        @NotNull
        TransactionType type,

        @NotBlank
        @Size(max = 255)
        String description,

        @NotBlank
        @Size(max = 100)
        String category,

        @NotNull
        LocalDate date

) {
}