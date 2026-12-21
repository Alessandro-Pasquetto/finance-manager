package io.github.ale.transfer;

import io.github.ale.transaction.dto.TransactionResponse;
import io.github.ale.transfer.dto.TransferRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transfers")
public class TransferController {
    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public List<TransactionResponse> createTransfer(@Valid @RequestBody TransferRequest request) {
        return transferService.createTransfer(request);
    }

    @DeleteMapping("/by-transaction/{transactionId}")
    public ResponseEntity<Void> deleteTransfer(@PathVariable Long transactionId) {
        transferService.deleteTransfer(transactionId);
        return ResponseEntity.noContent().build();
    }
}