package io.github.ale.account;

import io.github.ale.account.dto.AccountResponse;
import io.github.ale.account.dto.CreateAccountRequest;
import io.github.ale.user.User;
import io.github.ale.user.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    public AccountService(
            AccountRepository accountRepository,
            UserRepository userRepository
    ) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> getAccounts() {
        User user = getAuthenticatedUser();

        return accountRepository.findAllByUser_Id(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request) {
        User user = getAuthenticatedUser();

        Account account = new Account(
                user,
                request.name(),
                request.bank(),
                request.iban(),
                request.initialBalance()
        );

        Account savedAccount = accountRepository.save(account);

        return toResponse(savedAccount);
    }

    private User getAuthenticatedUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        return userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found"));
    }

    private AccountResponse toResponse(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getName(),
                account.getBank(),
                account.getIban(),
                account.getBalance()
        );
    }
}