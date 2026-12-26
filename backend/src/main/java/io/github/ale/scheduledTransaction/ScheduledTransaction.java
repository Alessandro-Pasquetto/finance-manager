package io.github.ale.scheduledTransaction;

import io.github.ale.account.Account;
import io.github.ale.transaction.TransactionType;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "scheduled_transactions")
public class ScheduledTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TransactionType type;

    @Column(length = 100)
    private String category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_account_id")
    private Account destinationAccount;

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ScheduleFrequency frequency;

    @Column(nullable = false)
    private LocalDate startDate;

    private LocalDate endDate;

    @Column(nullable = false)
    private LocalDate nextExecutionDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ScheduleStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected ScheduledTransaction() {
    }

    public ScheduledTransaction(
            String description,
            TransactionType type,
            String category,
            Account account,
            Account destinationAccount,
            BigDecimal amount,
            ScheduleFrequency frequency,
            LocalDate startDate,
            LocalDate endDate
    ) {
        this.description = description;
        this.type = type;
        this.category = category;
        this.account = account;
        this.destinationAccount = destinationAccount;
        this.amount = amount;
        this.frequency = frequency;
        this.startDate = startDate;
        this.endDate = endDate;
        this.nextExecutionDate = startDate;
        this.status = ScheduleStatus.ACTIVE;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public String getDescription() {
        return description;
    }

    public TransactionType getType() {
        return type;
    }

    public String getCategory() {
        return category;
    }

    public Account getAccount() {
        return account;
    }

    public Account getDestinationAccount() {
        return destinationAccount;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public ScheduleFrequency getFrequency() {
        return frequency;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public LocalDate getNextExecutionDate() {
        return nextExecutionDate;
    }

    public ScheduleStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setStatus(ScheduleStatus scheduleStatus) {
        this.status = scheduleStatus;
    }

    public void update(
            String description,
            TransactionType type,
            String category,
            Account account,
            Account destinationAccount,
            BigDecimal amount,
            ScheduleFrequency frequency,
            LocalDate startDate,
            LocalDate endDate
    ) {
        boolean startDateChanged = !this.startDate.equals(startDate);

        this.description = description;
        this.type = type;
        this.category = category;
        this.account = account;
        this.destinationAccount = destinationAccount;
        this.amount = amount;
        this.frequency = frequency;
        this.startDate = startDate;
        this.endDate = endDate;

        if (startDateChanged) {
            this.nextExecutionDate = startDate;
        }
    }

    public void advanceNextExecutionDate() {
        this.nextExecutionDate = switch (this.frequency) {
            case DAILY -> this.nextExecutionDate.plusDays(1);
            case WEEKLY -> this.nextExecutionDate.plusWeeks(1);
            case MONTHLY -> this.nextExecutionDate.plusMonths(1);
            case YEARLY -> this.nextExecutionDate.plusYears(1);
        };
    }
}