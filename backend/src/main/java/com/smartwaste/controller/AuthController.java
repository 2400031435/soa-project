package com.smartwaste.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        if ("admin".equalsIgnoreCase(username) && "admin123".equals(password)) {
            Map<String, Object> resp = new HashMap<>();
            resp.put("accessToken", "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsInJvbGUiOiJST0xFX0FETUlOIn0.mockSignatureKey");
            resp.put("tokenType", "Bearer");
            resp.put("role", "ROLE_ADMIN");
            resp.put("username", username);
            return ResponseEntity.ok(resp);
        } else if (username != null && !username.trim().isEmpty()) {
            Map<String, Object> resp = new HashMap<>();
            resp.put("accessToken", "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJjaXRpemVuIiwicm9sZSI6IlJPTEVfQ0lUSVpFTiJ9.mockSignatureKey");
            resp.put("tokenType", "Bearer");
            resp.put("role", "ROLE_CITIZEN");
            resp.put("username", username);
            return ResponseEntity.ok(resp);
        }

        Map<String, String> err = new HashMap<>();
        err.put("error", "Invalid Credentials");
        return ResponseEntity.status(401).body(err);
    }
}
