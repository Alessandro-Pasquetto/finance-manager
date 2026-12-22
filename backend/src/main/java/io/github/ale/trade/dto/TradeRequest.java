package io.github.ale.trade.dto;

import io.github.ale.trade.TradeType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Digits;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TradeRequest(
        @NotNull
        Long investmentId,

        @NotNull
        Long accountId,

        @NotNull
        TradeType type,

        @NotNull
        @Positive
        @Digits(integer = 11, fraction = 8)
        BigDecimal quantity,

        @NotNull
        @DecimalMin("0.0")
        @Digits(integer = 11, fraction = 8)
        BigDecimal unitPrice,

        @DecimalMin("0.0")
        @Digits(integer = 11, fraction = 8)
        BigDecimal commission,

        @NotNull
        LocalDate executedAt
) {
}