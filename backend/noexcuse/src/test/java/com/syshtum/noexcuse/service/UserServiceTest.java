package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.exception.BadRequestException;
import com.syshtum.noexcuse.model.user.User;
import com.syshtum.noexcuse.repository.user.UserRepository;
import java.time.Clock;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Spy
    private Clock clock = Clock.systemUTC();

    @InjectMocks
    private UserService userService;

    @Test
    void updateTimeZone_savesNormalizedZone() {
        User user = User.builder().id(1L).build();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        userService.updateTimeZone(user, "Asia/Kolkata");

        assertEquals("Asia/Kolkata", user.getTimeZone());
        verify(userRepository).save(user);
    }

    @Test
    void updateTimeZone_rejectsAbbreviation() {
        User user = User.builder().id(1L).build();
        assertThrows(BadRequestException.class, () -> userService.updateTimeZone(user, "IST"));
        verify(userRepository, never()).findById(any());
    }

    @Test
    void updateTimeZone_rejectsGarbage() {
        User user = User.builder().id(1L).build();
        assertThrows(BadRequestException.class, () -> userService.updateTimeZone(user, "Not/AZone"));
        verify(userRepository, never()).findById(any());
    }
}
