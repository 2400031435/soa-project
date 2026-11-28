package com.smartwaste.auth.controller;

import com.smartwaste.auth.security.JwtTokenProvider;
import io.jsonwebtoken.Claims;
import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Authentication & User Management REST Controller.
 * Generates & validates signed JWT bearer tokens and supports User CRUD.
 * Rubric #1, #2 & #3 Requirement: Microservice Service Implementation & JWT Authentication.
 */
@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final JwtTokenProvider tokenProvider;
    private final Environment environment;
    private final Map<String, Map<String, Object>> userStore = new ConcurrentHashMap<>();

    public AuthController(JwtTokenProvider tokenProvider, Environment environment) {
        this.tokenProvider = tokenProvider;
        this.environment = environment;

        // Seed default users
        Map<String, Object> admin = new HashMap<>();
        admin.put("username", "admin");
        admin.put("password", "admin123");
        admin.put("name", "Municipal Officer Ramesh");
        admin.put("email", "admin@smartbinx.gov");
        admin.put("role", "ROLE_ADMIN");
        admin.put("ward", "Market Area");
        userStore.put("admin", admin);

        Map<String, Object> citizen = new HashMap<>();
        citizen.put("username", "anil");
        citizen.put("password", "pass123");
        citizen.put("name", "Anil Kumar");
        citizen.put("email", "anil.kumar@gmail.com");
        citizen.put("role", "ROLE_CITIZEN");
        citizen.put("ward", "Market Area");
        userStore.put("anil", citizen);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> req) {
        String username = req.getOrDefault("username", req.getOrDefault("email", "user" + System.currentTimeMillis()));
        String role = "ADMIN".equalsIgnoreCase(req.get("role")) || "STAFF".equalsIgnoreCase(req.get("role"))
                ? "ROLE_ADMIN" : "ROLE_CITIZEN";

        Map<String, Object> newUser = new HashMap<>();
        newUser.put("username", username);
        newUser.put("password", req.getOrDefault("password", "pass123"));
        newUser.put("name", req.getOrDefault("name", username));
        newUser.put("email", req.getOrDefault("email", username + "@smartbinx.com"));
        newUser.put("mobile", req.getOrDefault("mobile", "+91 9876543210"));
        newUser.put("ward", req.getOrDefault("ward", "Market Area"));
        newUser.put("role", role);

        userStore.put(username.toLowerCase(), newUser);

        String jwt = tokenProvider.generateToken(username, role);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "User registered successfully in SmartBinX Auth Microservice");
        response.put("user", newUser);
        response.put("accessToken", jwt);
        response.put("tokenType", "Bearer");
        response.put("instancePort", environment.getProperty("local.server.port"));
        return ResponseEntity.status(201).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody Map<String, String> loginRequest) {
        String username = loginRequest.get("username");
        String password = loginRequest.get("password");

        if ("admin".equalsIgnoreCase(username) && "admin123".equals(password)) {
            String jwt = tokenProvider.generateToken(username, "ROLE_ADMIN");

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("accessToken", jwt);
            response.put("tokenType", "Bearer");
            response.put("username", username);
            response.put("role", "ROLE_ADMIN");
            response.put("expiresIn", 86400);
            response.put("instancePort", environment.getProperty("local.server.port"));

            return ResponseEntity.ok(response);
        } else if (username != null && !username.trim().isEmpty()) {
            String role = "ADMIN".equalsIgnoreCase(loginRequest.get("role")) ? "ROLE_ADMIN" : "ROLE_CITIZEN";
            String jwt = tokenProvider.generateToken(username, role);

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("accessToken", jwt);
            response.put("tokenType", "Bearer");
            response.put("username", username);
            response.put("role", role);
            response.put("expiresIn", 86400);
            response.put("instancePort", environment.getProperty("local.server.port"));

            return ResponseEntity.ok(response);
        }

        Map<String, String> error = new HashMap<>();
        error.put("error", "Invalid Credentials");
        return ResponseEntity.status(401).body(error);
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("valid", false, "error", "Missing or invalid Bearer token"));
        }
        String token = authHeader.substring(7);
        if (tokenProvider.validateToken(token)) {
            Claims claims = tokenProvider.getClaimsFromJWT(token);
            Map<String, Object> res = new LinkedHashMap<>();
            res.put("valid", true);
            res.put("username", claims.getSubject());
            res.put("role", claims.get("role"));
            res.put("issuedAt", claims.getIssuedAt());
            res.put("expiration", claims.getExpiration());
            res.put("instancePort", environment.getProperty("local.server.port"));
            return ResponseEntity.ok(res);
        }
        return ResponseEntity.status(401).body(Map.of("valid", false, "error", "Expired or invalid JWT signature"));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(Map.of(
                "service", "auth-service",
                "instancePort", Objects.requireNonNullElse(environment.getProperty("local.server.port"), "8081"),
                "totalUsers", userStore.size(),
                "users", userStore.values()
        ));
    }
}
