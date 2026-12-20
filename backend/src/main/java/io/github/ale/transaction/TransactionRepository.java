package io.github.ale.transaction;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findAllByAccount_IdOrderByDateDescCreatedAtDesc(Long accountId);

    List<Transaction> findAllByAccount_User_IdOrderByDateDescCreatedAtDesc(Long userId);
}