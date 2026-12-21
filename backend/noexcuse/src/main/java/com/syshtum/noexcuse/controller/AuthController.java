package com.syshtum.noexcuse.controller;

import com.syshtum.noexcuse.mapper.UserMapper;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.service.JwtService;
import com.syshtum.noexcuse.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;
import com.syshtum.noexcuse.annotation.PublicEndpoint;
import com.syshtum.noexcuse.dto.auth.LoginRequestDTO;
import com.syshtum.noexcuse.dto.auth.RegisterRequestDTO;
import com.syshtum.noexcuse.dto.auth.UserResponseDTO;
import com.syshtum.noexcuse.service.RateLimiter;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final RateLimiter rateLimiter;
    @PostMapping("/login")
    @PublicEndpoint
    public ResponseEntity<UserResponseDTO> loginUser(
        @Valid @RequestBody LoginRequestDTO loginRequest,
        HttpServletRequest request
    ) {
        String loginInput = loginRequest.login();
        // Behind a proxy/LB set server.forward-headers-strategy; never trust X-Forwarded-For manually.
        String ipKey = "rl:login:ip:" + request.getRemoteAddr();
        String loginKey = "rl:login:fail:" + loginInput.trim().toLowerCase();
        if (rateLimiter.hit(ipKey, Duration.ofMinutes(1)) > 10 || rateLimiter.count(loginKey) >= 5) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many requests. Please try again later.");
        }

        Authentication auth;
        try {
            auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    loginInput,
                    loginRequest.password()
                )
            );
        } catch (AuthenticationException e) {
            rateLimiter.hit(loginKey, Duration.ofMinutes(15));
            throw e;
        }
        rateLimiter.reset(loginKey);
        User user = (User) auth.getPrincipal();
        String token = jwtService.generateToken(user);

        ResponseCookie cookie = ResponseCookie.from("access_token", token)
            .httpOnly(true)
            .secure(false)
            .path("/")
            .maxAge(60 * 60 * 24) // 1 day
            .sameSite("Lax")
            .build();
        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(UserMapper.toResponseDTO(user));
    }

    @PostMapping("/signup")
    @PublicEndpoint
    public ResponseEntity<UserResponseDTO> signup(
        @RequestBody RegisterRequestDTO registerDTO
    ) {
        User user = userService.registerUser(registerDTO);
        UserResponseDTO userResponse = UserMapper.toResponseDTO(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(userResponse);
    }

    @PostMapping("/forgot-password")
    @PublicEndpoint
    public ResponseEntity<String> forgotPassword(@RequestBody String email) {
        // TODO: Implement forgot password logic
        // This would typically:
        // 1. Check if email exists
        // 2. Generate a reset token
        // 3. Send reset email
        // 4. Return appropriate response

        return ResponseEntity.accepted().body(
            "Password reset instructions sent if email exists"
        );
    }

    @PostMapping("/username")
    @PublicEndpoint
    public ResponseEntity<String> searchUsername(@RequestBody String username) {
        boolean present = userService.existsByUsername(username);
        if (present) {
            return ResponseEntity.badRequest().body("User found");
        } else {
            return ResponseEntity.ok().body("User not found");
        }
    }

    @PostMapping("/authenticate")
    public ResponseEntity<?> authenticate(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Not authenticated");
        }
        User user = (User) authentication.getPrincipal();
        return ResponseEntity.ok(UserMapper.toResponseDTO(user));
    }
}
