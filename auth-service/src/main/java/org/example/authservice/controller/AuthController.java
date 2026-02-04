package org.example.authservice.controller;

import org.example.authservice.dto.AuthResponse;
import org.example.authservice.dto.LoginRequest;
import org.example.authservice.dto.RegisterRequest;
import org.example.authservice.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    @Autowired
    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public Map<String, String> register(@RequestBody Map<String, String> body) {
        log.info("=== Register Request ===");
        log.info("Body: {}", body);
        String email = body.get("email");
        String password = body.get("password");
        log.info("Email: {}, Password: {}", email, password);
        try {
            authService.register(email, password);
            return Map.of("message", "User registered successfully");
        } catch (Exception e) {
            log.error("Registration failed: {}", e.getMessage());
            throw e;
        }
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody Map<String, String> body) {
        log.info("=== Login Request ===");
        log.info("Body: {}", body);
        String email = body.get("email");
        String password = body.get("password");
        try {
            String token = authService.login(email, password);
            return new AuthResponse(token);
        } catch (Exception e) {
            log.error("Login failed: {}", e.getMessage());
            throw e;
        }
    }
}
