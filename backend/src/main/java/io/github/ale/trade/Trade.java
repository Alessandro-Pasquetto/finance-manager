package io.github.ale.trade;

import io.github.ale.investment.Investment;
import io.github.ale.transaction.Transaction;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "trades")
public class Trade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "investment_id", nullable = false)
    private Investment investment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_id", nullable = false)
    private Transaction transaction;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 4)
    private TradeType type;

    @Column(nullable = false, precision = 19, scale = 8)
    private BigDecimal quantity;

    @Column(name = "unit_price", nullable = false, precision = 19, scale = 8)
    private BigDecimal unitPrice;

    @Column(name = "cost_basis", precision = 19, scale = 8)
    private BigDecimal costBasis;

    @Column(nullable = false, precision = 19, scale = 8)
    private BigDecimal commission = BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Trade() {
    }

    public Trade(
            Investment investment,
            Transaction transaction,
            TradeType type,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal costBasis,
            BigDecimal commission
    ) {
        this.investment = investment;
        this.transaction = transaction;
        this.type = type;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.costBasis = costBasis;
        this.commission = commission != null ? commission : BigDecimal.ZERO;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Investment getInvestment() {
        return investment;
    }

    public Transaction getTransaction() {
        return transaction;
    }

    public TradeType getType() {
        return type;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public BigDecimal getCostBasis() {
        return costBasis;
    }

    public BigDecimal getCommission() {
        return commission;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCostBasis(BigDecimal costBasis) {
        this.costBasis = costBasis;
    }
}