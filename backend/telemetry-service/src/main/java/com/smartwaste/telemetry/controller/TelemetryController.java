package com.smartwaste.telemetry.controller;

import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.*;

/**
 * IoT Ultrasonic Sensor Telemetry Ingestion Controller.
 * Integrates with bin-service via Eureka LoadBalanced RestTemplate to update live fill percentage.
 */
@RestController
@RequestMapping("/api/v1/telemetry")
@CrossOrigin(origins = "*")
public class TelemetryController {

    private final RestTemplate restTemplate;
    private final Environment environment;
    private final List<Map<String, Object>> sensorLogs = Collections.synchronizedList(new ArrayList<>());

    public TelemetryController(RestTemplate restTemplate, Environment environment) {
        this.restTemplate = restTemplate;
        this.environment = environment;
    }

    @PostMapping("/data")
    public ResponseEntity<?> ingestSensorData(@RequestBody Map<String, Object> payload) {
        long binId = Long.parseLong(payload.getOrDefault("binId", 12).toString());
        double distanceCm = Double.parseDouble(payload.getOrDefault("distanceCm", 60.0).toString());
        double totalHeightCm = Double.parseDouble(payload.getOrDefault("totalHeightCm", 100.0).toString());
        int calculatedFill = payload.containsKey("calculatedFillLevel")
                ? Integer.parseInt(payload.get("calculatedFillLevel").toString())
                : (int) Math.round(((totalHeightCm - distanceCm) / totalHeightCm) * 100.0);

        Map<String, Object> logEntry = new LinkedHashMap<>();
        logEntry.put("logId", sensorLogs.size() + 1);
        logEntry.put("binId", binId);
        logEntry.put("distanceCm", distanceCm);
        logEntry.put("totalHeightCm", totalHeightCm);
        logEntry.put("calculatedFillLevel", calculatedFill);
        logEntry.put("sensorStatus", payload.getOrDefault("sensorStatus", "HEALTHY"));
        logEntry.put("batteryPercentage", payload.getOrDefault("batteryPercentage", 95));
        logEntry.put("timestamp", Instant.now().toString());
        sensorLogs.add(logEntry);

        // Service Integration: Push updated fill level to bin-service via Eureka Discovery
        String integrationStatus = "Synced with bin-service via Eureka";
        try {
            restTemplate.put("http://bin-service/api/v1/bins/" + binId + "/fill",
                    Map.of("fillLevel", calculatedFill));
        } catch (Exception e) {
            integrationStatus = "Logged locally (bin-service sync skipped: " + e.getMessage() + ")";
        }

        return ResponseEntity.status(201).body(Map.of(
                "service", "telemetry-service",
                "servedByInstancePort", Objects.requireNonNullElse(environment.getProperty("local.server.port"), "8083"),
                "integrationStatus", integrationStatus,
                "telemetryReading", logEntry
        ));
    }

    @GetMapping("/logs")
    public ResponseEntity<?> getTelemetryLogs() {
        return ResponseEntity.ok(Map.of(
                "service", "telemetry-service",
                "totalLogs", sensorLogs.size(),
                "logs", sensorLogs
        ));
    }
}
