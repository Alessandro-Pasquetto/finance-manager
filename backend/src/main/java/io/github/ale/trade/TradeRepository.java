package io.github.ale.trade;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    List<Trade> findAllByTransaction_Account_User_IdOrderByCreatedAtDesc(Long userId);
}