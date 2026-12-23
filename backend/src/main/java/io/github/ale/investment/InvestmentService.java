package io.github.ale.investment;

import io.github.ale.investment.dto.InvestmentRequest;
import io.github.ale.investment.dto.InvestmentResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class InvestmentService {

    private final InvestmentRepository investmentRepository;

    public InvestmentService(InvestmentRepository investmentRepository) {
        this.investmentRepository = investmentRepository;
    }

    public List<InvestmentResponse> findAll() {
        return investmentRepository.findAllByOrderByNameAsc()
                .stream()
                .map(InvestmentResponse::from)
                .toList();
    }

    @Transactional
    public InvestmentResponse create(InvestmentRequest request) {
        Investment investment = new Investment(
                request.name(),
                request.isin(),
                request.ticker(),
                request.exchange(),
                request.category(),
                request.currency(),
                request.currentUnitPrice()
        );

        return InvestmentResponse.from(investmentRepository.save(investment));
    }

    @Transactional
    public InvestmentResponse update(Long id, InvestmentRequest request) {
        Investment investment = investmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Investment not found"));

        investment.update(
                request.name(),
                request.isin(),
                request.ticker(),
                request.exchange(),
                request.category(),
                request.currency(),
                request.currentUnitPrice()
        );

        return InvestmentResponse.from(investment);
    }

    @Transactional
    public void delete(Long id) {
        Investment investment = investmentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Investment not found"));

        investmentRepository.delete(investment);
    }
}