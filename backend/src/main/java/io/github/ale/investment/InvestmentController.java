package io.github.ale.investment;

import io.github.ale.investment.dto.InvestmentRequest;
import io.github.ale.investment.dto.InvestmentResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/investments")
public class InvestmentController {

    private final InvestmentService investmentService;

    public InvestmentController(InvestmentService investmentService) {
        this.investmentService = investmentService;
    }

    @GetMapping
    public List<InvestmentResponse> getAll() {
        return investmentService.findAll();
    }

    @PostMapping
    public InvestmentResponse create(@Valid @RequestBody InvestmentRequest request) {
        return investmentService.create(request);
    }

    @PutMapping("/{id}")
    public InvestmentResponse update(
            @PathVariable Long id,
            @Valid @RequestBody InvestmentRequest request
    ) {
        return investmentService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        investmentService.delete(id);
    }
}