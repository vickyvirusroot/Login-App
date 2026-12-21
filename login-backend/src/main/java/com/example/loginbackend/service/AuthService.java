package com.example.loginbackend.service;

import com.example.loginbackend.dto.AuthResponse;
import com.example.loginbackend.dto.LoginRequest;
import com.example.loginbackend.entity.User;
import com.example.loginbackend.exception.InvalidCredentialsException;
import com.example.loginbackend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private static final Logger LOGGER = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AuthResponse login(LoginRequest request) {
        LOGGER.info("Authenticating username={}", request.getUsername());
        userRepository.findByUsernameAndPassword(request.getUsername(), request.getPassword())
                .orElseThrow(() -> {
                    LOGGER.warn("Invalid login attempt for username={}", request.getUsername());
                    return new InvalidCredentialsException("Invalid username or password");
                });
        LOGGER.info("Login successful for username={}", request.getUsername());
        return new AuthResponse("Login successful");
    }

    public AuthResponse logout() {
        LOGGER.info("Logout successful");
        return new AuthResponse("Logout successful");
    }

    public void seedDefaultUserIfMissing() {
        if (!userRepository.existsByUsername("admin")) {
            User user = new User();
            user.setUsername("admin");
            user.setPassword("admin123");
            userRepository.save(user);
            LOGGER.info("Seeded default admin user");
            return;
        }
        LOGGER.info("Default admin user already exists");
    }
}
