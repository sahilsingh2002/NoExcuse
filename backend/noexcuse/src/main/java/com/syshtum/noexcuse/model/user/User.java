package com.syshtum.noexcuse.model.user;

import com.syshtum.noexcuse.model.goal.Goal;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Collection;
import java.util.List;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
@Builder
@Entity
@Table(
    name = "users",
    uniqueConstraints = @UniqueConstraint(columnNames = "email")
)
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class User implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column
    private String resetToken;

    @Column
    private LocalDateTime resetTokenExpiry;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    @Column
    private UserRole role;

    @Builder.Default
    @Column(name = "current_streak", nullable = false, columnDefinition = "integer default 0")
    private Integer currentStreak = 0;

    @Column
    private LocalDate lastActiveDate;

    @Column(name = "time_zone", nullable = false, length = 64)
    @Builder.Default
    private String timeZone = "UTC";

    @Transient
    public ZoneId zone() {
        return ZoneId.of(timeZone);
    }

    @Builder.Default // specify lombok to keep default value when built unless specified
    @OneToMany(
        mappedBy = "user",
        cascade = CascadeType.ALL, // used to specify that when a user is deleted, all their goals should also be deleted
        orphanRemoval = false
    )
    private List<Goal> goals = new java.util.ArrayList<>();

    @PrePersist // before creating
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (currentStreak == null) {
            currentStreak = 0;
        }
    }

    @PreUpdate // before updating
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        return username;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }
}
