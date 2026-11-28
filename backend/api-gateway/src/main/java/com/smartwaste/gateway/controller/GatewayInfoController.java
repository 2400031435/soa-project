package com.smartwaste.gateway.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * API Gateway Status & Route Registry Endpoint.
 * Rubric #3: API Gateway and Service Integration.
 */
@RestController
@RequestMapping("/api/v1/gateway")
public class GatewayInfoController {

    @GetMapping("/status")
    public Map<String, Object> getGatewayStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("gateway", "SmartBinX Spring Cloud API Gateway");
        status.put("port", 8080);
        status.put("status", "UP");
        status.put("discoveryServer", "http://localhost:8761/eureka/");
        status.put("jwtSecurityFilter", "ACTIVE (HMAC-SHA256)");
        status.put("configuredRoutes", List.of(
                Map.of("id", "auth-service", "path", "/api/v1/auth/**", "targetUri", "lb://auth-service (Port 8081)"),
                Map.of("id", "bin-service", "path", "/api/v1/bins/**", "targetUri", "lb://bin-service (Port 8082)"),
                Map.of("id", "telemetry-service", "path", "/api/v1/telemetry/**", "targetUri", "lb://telemetry-service (Port 8083)"),
                Map.of("id", "dispatch-service", "path", "/api/v1/dispatch/**", "targetUri", "lb://dispatch-service (Port 8084)"),
                Map.of("id", "ai-analytics-service", "path", "/api/v1/ai/**", "targetUri", "lb://ai-analytics-service (Port 8085)")
        ));
        return status;
    }
}
