package com.smartwaste.bin.controller;

import com.smartwaste.bin.model.Bin;
import com.smartwaste.bin.service.BinService;
import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * Smart Bin CRUD & Load-Balanced REST Controller.
 * Rubric #1 & #3: Microservice Service Implementation & CRUD Operations with Load Balancing.
 */
@RestController
@RequestMapping("/api/v1/bins")
@CrossOrigin(origins = "*")
public class BinController {

    private final BinService binService;
    private final Environment environment;

    public BinController(BinService binService, Environment environment) {
        this.binService = binService;
        this.environment = environment;
    }

    private String getPort() {
        return Objects.requireNonNullElse(environment.getProperty("local.server.port"), "8082");
    }

    // 1. READ ALL BINS (GET /api/v1/bins)
    @GetMapping
    public ResponseEntity<?> getAllBins() {
        List<Bin> bins = binService.getAllBins();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("service", "bin-service");
        response.put("servedByInstancePort", getPort());
        response.put("totalBins", bins.size());
        response.put("fullBinsCount", bins.stream().filter(b -> b.getFillLevel() >= 80).count());
        response.put("bins", bins);
        return ResponseEntity.ok(response);
    }

    // 2. READ URGENT OVERFLOW BINS >= 80% (GET /api/v1/bins/urgent)
    @GetMapping("/urgent")
    public ResponseEntity<?> getUrgentBins() {
        List<Bin> urgentBins = binService.getUrgentBins();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("service", "bin-service");
        response.put("servedByInstancePort", getPort());
        response.put("urgentBinsCount", urgentBins.size());
        response.put("urgentBins", urgentBins);
        return ResponseEntity.ok(response);
    }

    // 3. READ BIN BY ID (GET /api/v1/bins/{id})
    @GetMapping("/{id}")
    public ResponseEntity<?> getBinById(@PathVariable Long id) {
        return binService.getBinById(id)
                .map(bin -> {
                    Map<String, Object> res = new LinkedHashMap<>();
                    res.put("servedByInstancePort", getPort());
                    res.put("bin", bin);
                    return ResponseEntity.ok(res);
                })
                .orElse(ResponseEntity.status(404).body(Map.of("error", "Bin #" + id + " not found")));
    }

    // 4. CREATE NEW BIN (POST /api/v1/bins)
    @PostMapping
    public ResponseEntity<?> createBin(@RequestBody Bin bin) {
        Bin created = binService.createBin(bin);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("message", "Smart Bin created successfully");
        res.put("servedByInstancePort", getPort());
        res.put("bin", created);
        return ResponseEntity.status(201).body(res);
    }

    // 5. UPDATE BIN DETAILS (PUT /api/v1/bins/{id})
    @PutMapping("/{id}")
    public ResponseEntity<?> updateBin(@PathVariable Long id, @RequestBody Bin updatedBin) {
        return binService.updateBin(id, updatedBin)
                .map(bin -> {
                    Map<String, Object> res = new LinkedHashMap<>();
                    res.put("message", "Smart Bin #" + id + " updated successfully");
                    res.put("servedByInstancePort", getPort());
                    res.put("bin", bin);
                    return ResponseEntity.ok(res);
                })
                .orElse(ResponseEntity.status(404).body(Map.of("error", "Bin #" + id + " not found")));
    }

    // 6. UPDATE BIN FILL PERCENTAGE (PUT /api/v1/bins/{id}/fill)
    @PutMapping("/{id}/fill")
    public ResponseEntity<?> updateBinFill(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        int newFill = payload.getOrDefault("fillLevel", 0);
        return binService.updateBinFillLevel(id, newFill)
                .map(bin -> {
                    Map<String, Object> res = new LinkedHashMap<>();
                    res.put("message", "Bin #" + id + " fill level updated to " + newFill + "%");
                    res.put("servedByInstancePort", getPort());
                    res.put("bin", bin);
                    return ResponseEntity.ok(res);
                })
                .orElse(ResponseEntity.status(404).body(Map.of("error", "Bin #" + id + " not found")));
    }

    // 7. DELETE BIN (DELETE /api/v1/bins/{id})
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBin(@PathVariable Long id) {
        boolean deleted = binService.deleteBin(id);
        if (deleted) {
            return ResponseEntity.ok(Map.of(
                    "message", "Bin #" + id + " deleted successfully",
                    "servedByInstancePort", getPort()
            ));
        }
        return ResponseEntity.status(404).body(Map.of("error", "Bin #" + id + " not found"));
    }
}
