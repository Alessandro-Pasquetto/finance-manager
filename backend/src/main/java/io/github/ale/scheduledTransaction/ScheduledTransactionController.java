package io.github.ale.scheduledTransaction;

import io.github.ale.scheduledTransaction.dto.ScheduledTransactionRequest;
import io.github.ale.scheduledTransaction.dto.ScheduledTransactionResponse;
import io.github.ale.scheduledTransaction.dto.ScheduledTransactionStatusRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scheduled-transactions")
public class ScheduledTransactionController {

    private final ScheduledTransactionService scheduledTransactionService;

    public ScheduledTransactionController(
            ScheduledTransactionService scheduledTransactionService
    ) {
        this.scheduledTransactionService = scheduledTransactionService;
    }

    @GetMapping
    public List<ScheduledTransactionResponse> getAll() {
        return scheduledTransactionService.getAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ScheduledTransactionResponse create(
            @Valid @RequestBody ScheduledTransactionRequest request
    ) {
        return scheduledTransactionService.create(request);
    }

    @PutMapping("/{id}")
    public ScheduledTransactionResponse update(
            @PathVariable Long id,
            @Valid @RequestBody ScheduledTransactionRequest request
    ) {
        return scheduledTransactionService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public ScheduledTransactionResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ScheduledTransactionStatusRequest request
    ) {
        return scheduledTransactionService.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        scheduledTransactionService.delete(id);
    }
}