package io.github.ale.position.dto;

import io.github.ale.position.Position;
import java.math.BigDecimal;

public record PositionResponse(
        Long id,
        Long investmentId,
        String investmentName,
        String category,
        String currency,
        BigDecimal quantity,
        BigDecimal investedAmount,
        BigDecimal currentUnitPrice
) {

    public static PositionResponse from(Position position) {
        return new PositionResponse(
                position.getId(),
                position.getInvestment().getId(),
                position.getInvestment().getName(),
                position.getInvestment().getCategory().name(),
                position.getInvestment().getCurrency(),
                position.getQuantity(),
                position.getInvestedAmount(),
                position.getInvestment().getCurrentUnitPrice()
        );
    }
}