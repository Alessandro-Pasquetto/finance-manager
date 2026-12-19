package io.github.ale.account;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {

    List<Account> findAllByUser_Id(Long userId);

    Optional<Account> findByIdAndUser_Id(Long id, Long userId);
}