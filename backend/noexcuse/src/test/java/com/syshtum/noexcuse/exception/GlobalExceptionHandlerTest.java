package com.syshtum.noexcuse.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.server.ResponseStatusException;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void responseStatusException_keepsStatusAndReason() {
        var res = handler.handleResponseStatusException(
            new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many requests")
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, res.getStatusCode());
        assertEquals("Too many requests", res.getBody().message());
    }

    @Test
    void authenticationException_returns401Generic() {
        var res = handler.handleAuthenticationException(
            new BadCredentialsException("Bad credentials")
        );
        assertEquals(HttpStatus.UNAUTHORIZED, res.getStatusCode());
        assertEquals("Invalid username or password", res.getBody().message());
    }

    @Test
    void genericException_hidesMessage() {
        var res = handler.handleGenericException(new RuntimeException("db password=secret"));
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, res.getStatusCode());
        assertEquals("An unexpected error occurred", res.getBody().message());
    }
}
