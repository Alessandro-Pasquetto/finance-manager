package io.github.ale.trade;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    List<Trade> findAllByTransaction_Account_User_IdOrderByCreatedAtDesc(Long userId);

    Optional<Trade> findByIdAndTransaction_Account_User_Id(Long id, Long userId);
}