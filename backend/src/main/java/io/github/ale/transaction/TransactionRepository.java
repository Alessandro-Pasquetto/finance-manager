package io.github.ale.transaction;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findAllByAccount_IdOrderByDateDescCreatedAtDesc(Long accountId);

    List<Transaction> findAllByAccount_User_IdOrderByDateDescCreatedAtDesc(Long userId);

    Optional<Transaction> findByIdAndAccount_User_Id(Long transactionId, Long userId);
}