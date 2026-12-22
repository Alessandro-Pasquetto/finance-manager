package io.github.ale.position;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PositionRepository extends JpaRepository<Position, Long> {

    List<Position> findAllByAccount_User_Id(Long userId);

    Optional<Position> findByInvestment_IdAndAccount_Id(Long investmentId, Long accountId);
}