package io.github.ale.transfer;

import io.github.ale.transaction.Transaction;
import jakarta.persistence.*;

@Entity
@Table(name = "transfers")
public class Transfer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "transaction_from_id", nullable = false, unique = true)
    private Transaction transactionFrom;

    @OneToOne(optional = false)
    @JoinColumn(name = "transaction_to_id", nullable = false, unique = true)
    private Transaction transactionTo;

    protected Transfer() {
    }

    public Transfer(Transaction transactionFrom, Transaction transactionTo) {
        this.transactionFrom = transactionFrom;
        this.transactionTo = transactionTo;
    }

    public Long getId() {
        return id;
    }

    public Transaction getTransactionFrom() {
        return transactionFrom;
    }

    public Transaction getTransactionTo() {
        return transactionTo;
    }
}