package com.syshtum.noexcuse.model.user;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public enum UserRole {
    USER("User"),
    ADMIN("Admin");

    private final String name;
}
