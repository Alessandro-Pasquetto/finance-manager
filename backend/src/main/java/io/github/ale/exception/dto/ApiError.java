package io.github.ale.exception.dto;

import java.time.LocalDateTime;

public record ApiError(

        int status,
        String code,
        String message,
        LocalDateTime timestamp
) {}