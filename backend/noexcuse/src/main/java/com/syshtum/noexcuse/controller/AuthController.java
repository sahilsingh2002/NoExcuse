package com.syshtum.noexcuse.controller;

import com.syshtum.noexcuse.dto.LoginRequestDTO;
import com.syshtum.noexcuse.dto.RegisterRequestDTO;
import com.syshtum.noexcuse.dto.UserResponseDTO;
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
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @PostMapping("/login")
    public ResponseEntity<UserResponseDTO> loginUser(
        @Valid @RequestBody LoginRequestDTO loginRequest
    ) {
        String loginInput = loginRequest.login();
        System.out.println("Login attempt for login: " + loginInput);

        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                loginInput,
                loginRequest.password()
            )
        );
        System.out.println(
            "Authentication successful for login: " + loginInput
        );
        System.out.println(
            "Authenticated user details: " + auth.getPrincipal()
        );
        User user = (User) auth.getPrincipal();
        String token = jwtService.generateToken(user);
        System.out.println("Generated JWT token: " + token);

        ResponseCookie cookie = ResponseCookie.from("access_token", token)
            .httpOnly(true)
            .secure(false)
            .path("/")
            .maxAge(24 * 60 * 60) // 1 day
            .sameSite("Lax")
            .build();
        return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(UserMapper.toResponseDTO(user));
    }

    @PostMapping("/signup")
    public ResponseEntity<UserResponseDTO> signup(
        @RequestBody RegisterRequestDTO registerDTO
    ) {
        System.out.println(
            "Signup attempt for email: " + registerDTO.getEmail()
        );
        User user = userService.registerUser(registerDTO);
        UserResponseDTO userResponse = UserMapper.toResponseDTO(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(userResponse);
    }

    @PostMapping("/forgot-password")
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
    public ResponseEntity<String> searchUsername(@RequestBody String username) {
        boolean present = userService.existsByUsername(username);
        if (present) {
            return ResponseEntity.badRequest().body("User found");
        } else {
            return ResponseEntity.ok().body("User not found");
        }
    }
}
