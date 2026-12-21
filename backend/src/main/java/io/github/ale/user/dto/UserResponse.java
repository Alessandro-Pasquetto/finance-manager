package io.github.ale.user.dto;

import java.time.LocalDateTime;

public record UserResponse(

        Long id,
        String username,
        LocalDateTime createdAt
) {}