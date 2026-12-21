package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.dto.auth.RegisterRequestDTO;
import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.model.user.UserRole;
import com.syshtum.noexcuse.repository.user.UserRepository;
import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Optional;
import java.time.DateTimeException;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor // this ensures that any bean required is made first and injected here
public class UserService {
    private final Clock clock;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    public User registerUser(RegisterRequestDTO registerDTO) {
        if (userRepository.findByEmail(registerDTO.getEmail()).isPresent()) {
            throw new IllegalArgumentException("Email Already Exists!");
        } else if (existsByUsername(registerDTO.getUsername())) {
            throw new IllegalArgumentException("Username Already Exists!");
        }

        String encodedPass = passwordEncoder.encode(registerDTO.getPassword());
        User user = User.builder()
            .name(registerDTO.getName())
            .email(registerDTO.getEmail())
            .username(registerDTO.getUsername())
            .passwordHash(encodedPass)
            .role(UserRole.USER)
            .build();
        return userRepository.save(user);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User loginUser(String email, String password) {
        User user = userRepository
            .findByEmail(email)
            .orElseThrow(() ->
                new IllegalArgumentException(
                    "User not found with email: " + email
                )
            );
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return user;
    }

    public Optional<User> findByResetToken(String resetToken) {
        return userRepository.findByResetToken(resetToken);
    }

    public Optional<String> createPasswordResetToken(String email) {
        return userRepository.findByEmail(email).map(user -> {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            user.setResetTokenExpiry(LocalDateTime.now(clock).plusSeconds(300));
            userRepository.save(user);
            return token;
        });
    }

    public Optional<User> resetPassword(String resetToken, String password) {
        return userRepository.findByResetToken(resetToken).map(user -> {
            String encodedPassword = passwordEncoder.encode(password);
            user.setPasswordHash(encodedPassword);
            userRepository.save(user);
            return user;
        });
    }
    public void updateTimeZone(User user, String timezone){
        ZoneId zoneId;
        try {
            zoneId = ZoneId.of(timezone);
        } catch (DateTimeException e) {
            throw new BadRequestException("Invalid timezone: " + timezone);
        }        
        User updatedUser = userRepository.findById(user.getId()).orElseThrow(() -> new BadRequestException("User not found"));
        updatedUser.setTimeZone(zoneId.toString());
        userRepository.save(updatedUser);
    }
}
