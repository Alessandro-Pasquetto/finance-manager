package io.github.ale.investment.dto;

import io.github.ale.investment.Investment;
import io.github.ale.investment.InvestmentCategory;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record InvestmentResponse(

        Long id,
        String name,
        String isin,
        String ticker,
        String exchange,
        InvestmentCategory category,
        String currency,
        BigDecimal currentUnitPrice,
        LocalDateTime lastPriceUpdate,
        LocalDateTime createdAt
) {
    public static InvestmentResponse from(Investment investment) {
        return new InvestmentResponse(
                investment.getId(),
                investment.getName(),
                investment.getIsin(),
                investment.getTicker(),
                investment.getExchange(),
                investment.getCategory(),
                investment.getCurrency(),
                investment.getCurrentUnitPrice(),
                investment.getLastPriceUpdate(),
                investment.getCreatedAt()
        );
    }
}