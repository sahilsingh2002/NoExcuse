package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.repository.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class CustomUserDetailService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String login) {
        // Implementation for loading user by email or username
        return userRepository
            .findByEmail(login)
            .or(() -> userRepository.findByUsername(login))
            .orElseThrow(() ->
                new UsernameNotFoundException(
                    "User not found with login: " + login
                )
            );
    }
}
