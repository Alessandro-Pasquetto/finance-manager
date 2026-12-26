package io.github.ale.trade.dto;

import io.github.ale.trade.Trade;
import io.github.ale.trade.TradeType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record TradeResponse(
        Long id,
        Long investmentId,
        String investmentName,
        TradeType type,
        Long accountId,
        String accountName,
        BigDecimal quantity,
        BigDecimal unitPrice,
        BigDecimal costBasis,
        BigDecimal commission,
        BigDecimal total,
        LocalDate date,
        LocalDateTime createdAt
) {

    public static TradeResponse from(Trade trade) {
        BigDecimal subtotal = trade.getQuantity().multiply(trade.getUnitPrice());

        BigDecimal total = trade.getType() == TradeType.BUY
                ? subtotal.add(trade.getCommission())
                : subtotal.subtract(trade.getCommission());

        return new TradeResponse(
                trade.getId(),
                trade.getInvestment().getId(),
                trade.getInvestment().getName(),
                trade.getType(),
                trade.getTransaction().getAccount().getId(),
                trade.getTransaction().getAccount().getName(),
                trade.getQuantity(),
                trade.getUnitPrice(),
                trade.getCostBasis(),
                trade.getCommission(),
                total,
                trade.getTransaction().getDate(),
                trade.getCreatedAt()
        );
    }
}