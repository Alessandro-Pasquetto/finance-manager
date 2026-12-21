package io.github.ale.account.dto;

import java.math.BigDecimal;

public record AccountResponse(

        Long id,
        String name,
        String bank,
        String iban,
        BigDecimal balance
) {
}