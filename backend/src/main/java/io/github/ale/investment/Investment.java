package io.github.ale.investment;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "investments")
public class Investment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 12)
    private String isin;

    @Column(length = 30)
    private String ticker;

    @Column(length = 50)
    private String exchange;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private InvestmentCategory category;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "current_unit_price", precision = 19, scale = 8)
    private BigDecimal currentUnitPrice;

    @Column(name = "last_price_update")
    private LocalDateTime lastPriceUpdate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Investment() {
    }

    public Investment(
            String name,
            String isin,
            String ticker,
            String exchange,
            InvestmentCategory category,
            String currency,
            BigDecimal currentUnitPrice
    ) {
        this.name = name;
        this.isin = isin;
        this.ticker = ticker;
        this.exchange = exchange;
        this.category = category;
        this.currency = currency;
        this.currentUnitPrice = currentUnitPrice;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();

        if (currentUnitPrice != null) {
            lastPriceUpdate = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getIsin() {
        return isin;
    }

    public String getTicker() {
        return ticker;
    }

    public String getExchange() {
        return exchange;
    }

    public InvestmentCategory getCategory() {
        return category;
    }

    public String getCurrency() {
        return currency;
    }

    public BigDecimal getCurrentUnitPrice() {
        return currentUnitPrice;
    }

    public LocalDateTime getLastPriceUpdate() {
        return lastPriceUpdate;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void update(
            String name,
            String isin,
            String ticker,
            String exchange,
            InvestmentCategory category,
            String currency,
            BigDecimal currentUnitPrice
    ) {
        this.name = name;
        this.isin = isin;
        this.ticker = ticker;
        this.exchange = exchange;
        this.category = category;
        this.currency = currency;

        if (!Objects.equals(this.currentUnitPrice, currentUnitPrice)) {
            this.currentUnitPrice = currentUnitPrice;
            this.lastPriceUpdate = LocalDateTime.now();
        }
    }
}