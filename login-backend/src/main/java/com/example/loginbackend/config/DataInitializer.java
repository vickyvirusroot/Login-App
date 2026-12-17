package com.example.loginbackend.config;

import com.example.loginbackend.service.AuthService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeDefaultUser(AuthService authService) {
        return args -> authService.seedDefaultUserIfMissing();
    }
}
