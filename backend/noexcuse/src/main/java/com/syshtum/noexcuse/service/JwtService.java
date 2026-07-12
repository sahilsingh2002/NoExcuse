package com.syshtum.noexcuse.service;

import com.syshtum.noexcuse.model.user.User;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms}")
    private long jwtExpirationMs;

    public String generateToken(User user) {
        System.out.println("Generating JWT token for user: " + user.getEmail());
        return Jwts.builder()
            .setSubject(user.getEmail())
            .setIssuedAt(new Date())
            .setExpiration(
                new Date(System.currentTimeMillis() + jwtExpirationMs)
            )
            .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes()))
            .compact();
    } // this becomes {sub: user.getEmail(), iat: ..., exp: ...} and is signed with the secret key
}
