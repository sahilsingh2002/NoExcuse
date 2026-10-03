package com.syshtum.noexcuse.dto.auth;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * Data Transfer Object for User entity.
 * Used to transfer user data between service and controller layers.
 * Excludes sensitive fields like password hash and reset tokens.
 */

@Builder
@Getter
@Setter
public class UserResponseDTO {

    private Long id;
    private String name;
    private String username;
    private String email;

    // Constructor
    public UserResponseDTO(Long id, String name, String username, String email) {
        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
    }

    // Builder pattern for easier construction
}