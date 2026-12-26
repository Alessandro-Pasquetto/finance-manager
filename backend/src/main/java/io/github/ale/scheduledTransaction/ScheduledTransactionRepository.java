package io.github.ale.scheduledTransaction;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ScheduledTransactionRepository extends JpaRepository<ScheduledTransaction, Long> {

    List<ScheduledTransaction> findAllByAccount_User_Id(Long userId);

    Optional<ScheduledTransaction> findByIdAndAccount_User_Id(Long id, Long userId);

    List<ScheduledTransaction> findAllByAccount_User_IdAndStatusAndNextExecutionDateLessThanEqual(
            Long userId,
            ScheduleStatus status,
            LocalDate date
    );
}