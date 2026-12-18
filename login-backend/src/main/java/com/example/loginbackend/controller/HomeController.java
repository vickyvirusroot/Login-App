package com.example.loginbackend.controller;

import com.example.loginbackend.dto.HomeResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:4200", "http://16.171.24.104:4200"})
public class HomeController {

    @GetMapping("/home")
    public ResponseEntity<HomeResponse> getHomeMessage() {
        return ResponseEntity.ok(new HomeResponse("Hello! Welcome to the application."));
    }
}
