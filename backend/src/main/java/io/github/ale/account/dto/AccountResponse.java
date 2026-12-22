package io.github.ale.account.dto;

import io.github.ale.account.Account;
import java.math.BigDecimal;

public record AccountResponse(

        Long id,
        String name,
        String bank,
        String iban,
        BigDecimal balance
) {
    public static AccountResponse from(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getName(),
                account.getBank(),
                account.getIban(),
                account.getBalance()
        );
    }
}