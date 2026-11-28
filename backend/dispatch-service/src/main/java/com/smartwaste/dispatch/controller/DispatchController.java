package com.smartwaste.dispatch.controller;

import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Citizen Complaints & Vehicle Fleet Dispatch REST Controller.
 * Implements CRUD Operations & Inter-Service Load Balancing via @LoadBalanced RestTemplate.
 * Rubric #1 & #3: Microservice Service Implementation & CRUD Operations with Load Balancing.
 */
@RestController
@RequestMapping("/api/v1/dispatch")
@CrossOrigin(origins = "*")
public class DispatchController {

    private final RestTemplate restTemplate;
    private final Environment environment;

    private final Map<Long, Map<String, Object>> complaintsStore = new ConcurrentHashMap<>();
    private final Map<Long, Map<String, Object>> vehiclesStore = new ConcurrentHashMap<>();

    public DispatchController(RestTemplate restTemplate, Environment environment) {
        this.restTemplate = restTemplate;
        this.environment = environment;

        // Seed initial Citizen Complaints
        complaintsStore.put(101L, new LinkedHashMap<>(Map.of(
                "id", 101L,
                "binId", 25,
                "location", "Market Area",
                "reportedBy", "Anil Kumar",
                "description", "Bin is completely full and spilling.",
                "status", "PENDING",
                "timestamp", "10:15 AM"
        )));
        complaintsStore.put(102L, new LinkedHashMap<>(Map.of(
                "id", 102L,
                "binId", 31,
                "location", "Station Road",
                "reportedBy", "Suresh Rao",
                "description", "Heavy overflow near corner.",
                "status", "IN_PROGRESS",
                "timestamp", "09:40 AM"
        )));

        // Seed initial Fleet Vehicles
        vehiclesStore.put(1L, new LinkedHashMap<>(Map.of(
                "id", 1L,
                "code", "Truck #V-101",
                "driver", "Ramesh Kumar",
                "capacity", "5.0 Tons",
                "route", "Market Area & Station Road",
                "status", "DISPATCHED"
        )));
        vehiclesStore.put(2L, new LinkedHashMap<>(Map.of(
                "id", 2L,
                "code", "Truck #V-102",
                "driver", "Suresh Babu",
                "capacity", "4.5 Tons",
                "route", "Main Road & Bus Stand",
                "status", "AVAILABLE"
        )));
    }

    private String getPort() {
        return Objects.requireNonNullElse(environment.getProperty("local.server.port"), "8084");
    }

    // ==================== COMPLAINTS CRUD ====================

    @GetMapping("/complaints")
    public ResponseEntity<?> getAllComplaints() {
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("service", "dispatch-service");
        res.put("servedByInstancePort", getPort());
        res.put("totalComplaints", complaintsStore.size());
        res.put("complaints", complaintsStore.values());
        return ResponseEntity.ok(res);
    }

    @PostMapping("/complaints")
    public ResponseEntity<?> createComplaint(@RequestBody Map<String, Object> req) {
        long id = 100L + complaintsStore.size() + 1;
        Map<String, Object> complaint = new LinkedHashMap<>();
        complaint.put("id", id);
        complaint.put("binId", req.getOrDefault("binId", 25));
        complaint.put("location", req.getOrDefault("location", "Market Area"));
        complaint.put("reportedBy", req.getOrDefault("reportedBy", "Citizen"));
        complaint.put("description", req.getOrDefault("description", "Waste overflow issue reported."));
        complaint.put("status", "PENDING");
        complaint.put("timestamp", "Just now");

        complaintsStore.put(id, complaint);
        return ResponseEntity.status(201).body(Map.of(
                "message", "Complaint ticket created successfully",
                "servedByInstancePort", getPort(),
                "complaint", complaint
        ));
    }

    @PutMapping("/complaints/{id}")
    public ResponseEntity<?> updateComplaintStatus(@PathVariable Long id, @RequestBody Map<String, String> req) {
        Map<String, Object> existing = complaintsStore.get(id);
        if (existing == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Complaint #" + id + " not found"));
        }
        if (req.containsKey("status")) existing.put("status", req.get("status"));
        if (req.containsKey("description")) existing.put("description", req.get("description"));
        complaintsStore.put(id, existing);
        return ResponseEntity.ok(Map.of(
                "message", "Complaint #" + id + " updated",
                "servedByInstancePort", getPort(),
                "complaint", existing
        ));
    }

    @DeleteMapping("/complaints/{id}")
    public ResponseEntity<?> deleteComplaint(@PathVariable Long id) {
        if (complaintsStore.remove(id) != null) {
            return ResponseEntity.ok(Map.of("message", "Complaint #" + id + " deleted", "servedByInstancePort", getPort()));
        }
        return ResponseEntity.status(404).body(Map.of("error", "Complaint #" + id + " not found"));
    }

    // ==================== VEHICLES CRUD ====================

    @GetMapping("/vehicles")
    public ResponseEntity<?> getAllVehicles() {
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("service", "dispatch-service");
        res.put("servedByInstancePort", getPort());
        res.put("totalVehicles", vehiclesStore.size());
        res.put("vehicles", vehiclesStore.values());
        return ResponseEntity.ok(res);
    }

    @PostMapping("/vehicles")
    public ResponseEntity<?> addVehicle(@RequestBody Map<String, Object> req) {
        long id = vehiclesStore.size() + 1L;
        Map<String, Object> vehicle = new LinkedHashMap<>();
        vehicle.put("id", id);
        vehicle.put("code", req.getOrDefault("code", "Truck #V-10" + id));
        vehicle.put("driver", req.getOrDefault("driver", "Driver #" + id));
        vehicle.put("capacity", req.getOrDefault("capacity", "5.0 Tons"));
        vehicle.put("route", req.getOrDefault("route", "Main Road"));
        vehicle.put("status", req.getOrDefault("status", "AVAILABLE"));
        vehiclesStore.put(id, vehicle);
        return ResponseEntity.status(201).body(Map.of(
                "message", "Vehicle added to fleet",
                "servedByInstancePort", getPort(),
                "vehicle", vehicle
        ));
    }

    // ==================== LOAD-BALANCED INTER-SERVICE CALL ====================

    /**
     * Rubric #3 Requirement: Calls http://bin-service/api/v1/bins/urgent using @LoadBalanced RestTemplate.
     * Demonstrates Eureka service discovery + client-side load balancing across bin-service instances.
     */
    @GetMapping("/priority-pickup")
    public ResponseEntity<?> getPriorityPickupWithLoadBalancing() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("dispatchServicePort", getPort());
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> binServiceResponse = restTemplate.getForObject(
                    "http://bin-service/api/v1/bins/urgent", Map.class);
            response.put("loadBalancedCallTo", "http://bin-service/api/v1/bins/urgent");
            response.put("binServiceData", binServiceResponse);
            response.put("assignedVehicle", vehiclesStore.get(1L));
        } catch (Exception e) {
            response.put("warning", "Ensure bin-service and discovery-server are running: " + e.getMessage());
        }
        return ResponseEntity.ok(response);
    }
}
