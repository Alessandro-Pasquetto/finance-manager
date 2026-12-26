package io.github.ale.transaction;

import io.github.ale.transaction.dto.TransactionRequest;
import io.github.ale.transaction.dto.TransactionResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionResponse>> getAll() {
        return ResponseEntity.ok(
                transactionService.getAll()
        );
    }

    @GetMapping("/accounts/{accountId}/transactions")
    public ResponseEntity<List<TransactionResponse>> getByAccount(
            @PathVariable Long accountId
    ) {
        return ResponseEntity.ok(
                transactionService.getByAccount(accountId)
        );
    }

    @PostMapping("/accounts/{accountId}/transactions")
    public ResponseEntity<TransactionResponse> create(
            @PathVariable Long accountId,
            @Valid @RequestBody TransactionRequest request
    ) {
        TransactionResponse response = transactionService.create(accountId, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/transactions/{transactionId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long transactionId
    ) {
        transactionService.delete(transactionId);

        return ResponseEntity.noContent().build();
    }
}