package com.syshtum.noexcuse.controller;

import com.syshtum.noexcuse.dto.auth.LoginRequestDTO;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.service.JwtService;
import com.syshtum.noexcuse.service.RateLimiter;
import com.syshtum.noexcuse.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    private static final String IP_KEY = "rl:login:ip:1.2.3.4";
    private static final String FAIL_KEY = "rl:login:fail:sahil";

    @Mock private UserService userService;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;
    @Mock private RateLimiter rateLimiter;
    @Mock private HttpServletRequest request;

    private AuthController controller;
    private final LoginRequestDTO login = new LoginRequestDTO(" Sahil ", "secret123");

    @BeforeEach
    void setUp() {
        controller = new AuthController(userService, authenticationManager, jwtService, rateLimiter);
        when(request.getRemoteAddr()).thenReturn("1.2.3.4");
    }

    @Test
    void ipOverLimit_returns429_andSkipsAuth() {
        when(rateLimiter.hit(eq(IP_KEY), any())).thenReturn(11L);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
            () -> controller.loginUser(login, request));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
        verify(authenticationManager, never()).authenticate(any());
    }

    @Test
    void accountLocked_returns429_andSkipsAuth() {
        when(rateLimiter.hit(eq(IP_KEY), any())).thenReturn(1L);
        when(rateLimiter.count(FAIL_KEY)).thenReturn(5L);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
            () -> controller.loginUser(login, request));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
        verify(authenticationManager, never()).authenticate(any());
    }

    @Test
    void wrongPassword_countsFailure_andRethrows() {
        when(rateLimiter.hit(eq(IP_KEY), any())).thenReturn(1L);
        when(rateLimiter.count(FAIL_KEY)).thenReturn(0L);
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad"));

        assertThrows(BadCredentialsException.class, () -> controller.loginUser(login, request));

        verify(rateLimiter).hit(eq(FAIL_KEY), eq(Duration.ofMinutes(15)));
        verify(rateLimiter, never()).reset(any());
    }

    @Test
    void success_resetsFailCounter_andSetsCookie() {
        User user = User.builder().id(1L).username("sahil").email("s@x.com").name("Sahil").build();
        Authentication auth = org.mockito.Mockito.mock(Authentication.class);
        when(auth.getPrincipal()).thenReturn(user);
        when(rateLimiter.hit(eq(IP_KEY), any())).thenReturn(1L);
        when(rateLimiter.count(FAIL_KEY)).thenReturn(0L);
        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(jwtService.generateToken(user)).thenReturn("tok");

        ResponseEntity<?> res = controller.loginUser(login, request);

        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertTrue(res.getHeaders().getFirst(HttpHeaders.SET_COOKIE).contains("access_token=tok"));
        verify(rateLimiter).reset(FAIL_KEY);
        ArgumentCaptor<Authentication> captor = ArgumentCaptor.forClass(Authentication.class);
        verify(authenticationManager).authenticate(captor.capture());
        assertEquals(" Sahil ", captor.getValue().getPrincipal());
    }
}
