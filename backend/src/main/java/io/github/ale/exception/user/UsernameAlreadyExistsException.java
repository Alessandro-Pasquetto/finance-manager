package io.github.ale.exception.user;

import io.github.ale.exception.base.ApiException;
import org.springframework.http.HttpStatus;

public class UsernameAlreadyExistsException extends ApiException {

    public UsernameAlreadyExistsException() {
        super(
                HttpStatus.CONFLICT,
                "USERNAME_ALREADY_EXISTS",
                "Username already exists"
        );
    }
}