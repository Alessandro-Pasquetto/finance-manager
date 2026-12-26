package io.github.ale.position;

import io.github.ale.account.Account;
import io.github.ale.investment.Investment;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(
        name = "positions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_positions_investment_account",
                        columnNames = {"investment_id", "account_id"}
                )
        }
)
public class Position {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "investment_id", nullable = false)
    private Investment investment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @Column(nullable = false, precision = 19, scale = 8)
    private BigDecimal quantity;

    @Column(name = "invested_amount", nullable = false, precision = 19, scale = 8)
    private BigDecimal investedAmount;

    protected Position() {
    }

    public Position(
            Investment investment,
            Account account,
            BigDecimal quantity,
            BigDecimal investedAmount
    ) {
        this.investment = investment;
        this.account = account;
        this.quantity = quantity;
        this.investedAmount = investedAmount;
    }

    public Long getId() {
        return id;
    }

    public Investment getInvestment() {
        return investment;
    }

    public Account getAccount() {
        return account;
    }

    public BigDecimal getQuantity() {
        return quantity;
    }

    public BigDecimal getInvestedAmount() {
        return investedAmount;
    }

    public void addQuantityAndInvestedAmount(BigDecimal quantity, BigDecimal investedAmount) {
        this.quantity = this.quantity.add(quantity);
        this.investedAmount = this.investedAmount.add(investedAmount);
    }

    public void subtractQuantityAndInvestedAmount(BigDecimal quantity, BigDecimal investedAmount) {
        this.quantity = this.quantity.subtract(quantity);
        this.investedAmount = this.investedAmount.subtract(investedAmount);
    }
}