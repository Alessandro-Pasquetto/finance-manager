package io.github.ale.auth;

import io.github.ale.exception.auth.InvalidCredentialsException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;

    public AuthService(AuthenticationManager authenticationManager) {
        this.authenticationManager = authenticationManager;
    }

    public Authentication login(String username, String password) {
        Authentication authentication = new UsernamePasswordAuthenticationToken(username, password);

        try {
            return authenticationManager.authenticate(authentication);
        } catch (BadCredentialsException ex) {
            throw new InvalidCredentialsException();
        }
    }
}