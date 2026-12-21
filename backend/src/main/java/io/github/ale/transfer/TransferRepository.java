package io.github.ale.transfer;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TransferRepository extends JpaRepository<Transfer, Long> {
    Optional<Transfer> findByTransactionFrom_IdOrTransactionTo_Id(Long transactionFromId, Long transactionToId);
}