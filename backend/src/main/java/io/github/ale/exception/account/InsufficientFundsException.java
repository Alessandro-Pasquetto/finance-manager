package io.github.ale.exception.account;

import io.github.ale.exception.base.ApiException;
import org.springframework.http.HttpStatus;

public class InsufficientFundsException extends ApiException {

    public InsufficientFundsException() {
        super(
                HttpStatus.BAD_REQUEST,
                "INSUFFICIENT_FUNDS",
                "Insufficient funds in the account"
        );
    }
}