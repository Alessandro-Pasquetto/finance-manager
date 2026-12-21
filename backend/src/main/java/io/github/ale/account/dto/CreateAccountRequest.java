package io.github.ale.account.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateAccountRequest(

        @NotBlank
        @Size(max = 100)
        String name,

        @Size(max = 100)
        String bank,

        @Size(max = 34)
        String iban,

        @NotNull
        @DecimalMin("0.00")
        BigDecimal initialBalance
) {
}