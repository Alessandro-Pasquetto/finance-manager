package io.github.ale.account;

import io.github.ale.account.dto.AccountResponse;
import io.github.ale.account.dto.CreateAccountRequest;
import io.github.ale.security.AuthenticatedUserService;
import io.github.ale.user.User;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public AccountService(
            AccountRepository accountRepository,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.accountRepository = accountRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> getAccounts() {
        User user = authenticatedUserService.getAuthenticatedUser();

        return accountRepository.findAllByUser_Id(user.getId())
                .stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long accountId) {
        User user = authenticatedUserService.getAuthenticatedUser();

        Account account = accountRepository.findByIdAndUser_Id(accountId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));

        return AccountResponse.from(account);
    }

    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request) {
        User user = authenticatedUserService.getAuthenticatedUser();

        Account account = new Account(
                user,
                request.name(),
                request.bank(),
                request.iban(),
                request.initialBalance()
        );

        Account savedAccount = accountRepository.save(account);

        return AccountResponse.from(savedAccount);
    }

    @Transactional
    public void deleteAccount(Long accountId) {
        User user = authenticatedUserService.getAuthenticatedUser();

        Account account = accountRepository.findByIdAndUser_Id(accountId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));

        accountRepository.delete(account);
    }
}