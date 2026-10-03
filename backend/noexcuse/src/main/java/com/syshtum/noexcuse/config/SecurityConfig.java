package com.syshtum.noexcuse.config;

import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;
import com.syshtum.noexcuse.annotation.PublicEndpoint;
import java.util.List;
import java.util.ArrayList;

import lombok.RequiredArgsConstructor;
@RequiredArgsConstructor
@EnableMethodSecurity
@Configuration
public class SecurityConfig {
    
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http, ApplicationContext context // context knows all beans and components and their locations
    ) throws Exception {

        RequestMappingHandlerMapping mapping = context.getBean(RequestMappingHandlerMapping.class);
        // We ask the context for the RequestMappingHandlerMapping.
        // This specific bean contains a map of EVERY single URL route in your entire application.

        List<String> publicPaths = new ArrayList<>();
        mapping.getHandlerMethods().forEach((requestMappingInfo, handlerMethod) -> {
            boolean hasAnnotation = handlerMethod.hasMethodAnnotation(PublicEndpoint.class) || handlerMethod.getBeanType().isAnnotationPresent(PublicEndpoint.class);
            if(hasAnnotation){
                if(requestMappingInfo.getPatternValues()!=null){
                    publicPaths.addAll(requestMappingInfo.getPatternValues());
                }
            }
            
        });
        /*
        if got through all the beans, checked if any has public endpoint annotation, in method or class, if yess, then check all paths related to it, add those all to publicPaths
        */
        String[] publicPathsArray = publicPaths.toArray(new String[0]); // the filter needs array, not List

        http
                .csrf(csrf -> csrf.disable())

                .authorizeHttpRequests(auth -> {
                     if (publicPathsArray.length > 0) {
                        auth.requestMatchers(publicPathsArray).permitAll();
                        }
                    auth
                        .anyRequest()
                        .authenticated();
    })
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
        AuthenticationConfiguration config
        )  {
    return config.getAuthenticationManager();
        }

}