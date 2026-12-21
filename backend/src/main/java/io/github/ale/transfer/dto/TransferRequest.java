package io.github.ale.transfer.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransferRequest(

        @NotNull
        Long sourceAccountId,

        @NotNull
        Long beneficiaryAccountId,

        @NotNull
        @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
        BigDecimal amount,

        @NotBlank
        @Size(max = 255)
        String description,

        @NotNull
        LocalDate date
) {
}