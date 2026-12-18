package com.syshtum.noexcuse.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import lombok.RequiredArgsConstructor;
import com.syshtum.noexcuse.service.UserService;

import jakarta.validation.Valid;


import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.dto.user.UpdateTimeZoneDTO;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PatchMapping("/me/timezone")
    public ResponseEntity<Void> updateTimezone(@Valid @RequestBody UpdateTimeZoneDTO timezone, @AuthenticationPrincipal User user) {
        userService.updateTimeZone(user, timezone.timeZone());
        return ResponseEntity.noContent().build();
    }
    
    
}
