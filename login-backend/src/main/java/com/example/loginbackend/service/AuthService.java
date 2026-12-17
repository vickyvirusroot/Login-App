package com.example.loginbackend.service;

import com.example.loginbackend.dto.AuthResponse;
import com.example.loginbackend.dto.LoginRequest;
import com.example.loginbackend.entity.User;
import com.example.loginbackend.exception.InvalidCredentialsException;
import com.example.loginbackend.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AuthResponse login(LoginRequest request) {
        userRepository.findByUsernameAndPassword(request.getUsername(), request.getPassword())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid username or password"));
        return new AuthResponse("Login successful");
    }

    public AuthResponse logout() {
        return new AuthResponse("Logout successful");
    }

    public void seedDefaultUserIfMissing() {
        if (!userRepository.existsByUsername("admin")) {
            User user = new User();
            user.setUsername("admin");
            user.setPassword("admin123");
            userRepository.save(user);
        }
    }
}
