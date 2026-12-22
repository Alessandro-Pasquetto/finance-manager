package io.github.ale.investment.dto;

import io.github.ale.investment.InvestmentCategory;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record InvestmentRequest(

        @NotBlank
        @Size(max = 150)
        String name,

        @Size(max = 12)
        String isin,

        @Size(max = 30)
        String ticker,

        @Size(max = 50)
        String exchange,

        @NotNull
        InvestmentCategory category,

        @NotBlank
        @Size(min = 3, max = 3)
        String currency,

        @DecimalMin("0.0")
        @Digits(integer = 11, fraction = 8)
        BigDecimal currentUnitPrice
) {
}