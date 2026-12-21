package com.syshtum.noexcuse.dto.user;


import jakarta.validation.constraints.NotBlank;

public record UpdateTimeZoneDTO(@NotBlank String timeZone) {}
