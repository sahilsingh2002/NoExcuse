package com.syshtum.noexcuse.mapper;

import com.syshtum.noexcuse.dto.auth.LoginRequestDTO;
import com.syshtum.noexcuse.dto.auth.LoginResponseDTO;
import com.syshtum.noexcuse.dto.auth.RegisterRequestDTO;
import com.syshtum.noexcuse.dto.auth.UserResponseDTO;
import com.syshtum.noexcuse.model.user.User;
import org.springframework.stereotype.Component;

/**
 * Mapper for converting between User entity and DTOs.
 */
@Component
public class UserMapper {

    // Private constructor to prevent instantiation
    private UserMapper() {}

    public static User toEntity(RegisterRequestDTO registerDTO) {
        return User.builder()
            .name(registerDTO.getName())
            .email(registerDTO.getEmail())
            .username(registerDTO.getUsername())
            .build();
    }

    public static UserResponseDTO toAuthDTO(
        org.springframework.security.core.userdetails.User springUser
    ) {
        return UserResponseDTO.builder()
            .email(springUser.getUsername())
            .build();
    }

    public static UserResponseDTO toResponseDTO(User user) {
        return UserResponseDTO.builder()
            .id(user.getId())
            .name(user.getName())
            .username(user.getUsername())
            .email(user.getEmail())
            .build();
    }

    public static LoginRequestDTO toLoginRequestDTO(
        String login,
        String password
    ) {
        return new LoginRequestDTO(login, password);
    }

    public static LoginResponseDTO toLoginResponseDTO(String token, User user) {
        return new LoginResponseDTO(token, toResponseDTO(user));
    }
}
