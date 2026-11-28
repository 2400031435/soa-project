package com.smartwaste.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/bins")
@CrossOrigin(origins = "*")
public class BinController {

    private static final List<Map<String, Object>> BINS = new ArrayList<>();

    static {
        Map<String, Object> b1 = new HashMap<>();
        b1.put("id", 12);
        b1.put("name", "Bin #12");
        b1.put("location", "Main Road");
        b1.put("fillLevel", 40);
        b1.put("type", "Dry Waste");
        b1.put("capacity", "1000 L");
        b1.put("lastUpdated", "5 mins ago");
        BINS.add(b1);

        Map<String, Object> b2 = new HashMap<>();
        b2.put("id", 18);
        b2.put("name", "Bin #18");
        b2.put("location", "Bus Stand");
        b2.put("fillLevel", 75);
        b2.put("type", "Wet Waste");
        b2.put("capacity", "1200 L");
        b2.put("lastUpdated", "2 mins ago");
        BINS.add(b2);

        Map<String, Object> b3 = new HashMap<>();
        b3.put("id", 25);
        b3.put("name", "Bin #25");
        b3.put("location", "Market Area");
        b3.put("fillLevel", 95);
        b3.put("type", "Mixed Waste");
        b3.put("capacity", "1500 L");
        b3.put("lastUpdated", "Just now");
        BINS.add(b3);

        Map<String, Object> b4 = new HashMap<>();
        b4.put("id", 31);
        b4.put("name", "Bin #31");
        b4.put("location", "Station Road");
        b4.put("fillLevel", 90);
        b4.put("type", "Recyclables");
        b4.put("capacity", "1000 L");
        b4.put("lastUpdated", "1 min ago");
        BINS.add(b4);
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllBins() {
        return ResponseEntity.ok(BINS);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createBin(@RequestBody Map<String, Object> newBin) {
        if (!newBin.containsKey("id")) {
            newBin.put("id", (int) (Math.random() * 900) + 100);
        }
        newBin.put("lastUpdated", "Just now");
        BINS.add(0, newBin);
        return ResponseEntity.ok(newBin);
    }

    @PostMapping("/{id}/simulate")
    public ResponseEntity<Map<String, Object>> simulateTelemetry(@PathVariable Integer id) {
        for (Map<String, Object> bin : BINS) {
            if (Objects.equals(bin.get("id"), id)) {
                int current = (int) bin.get("fillLevel");
                int next = Math.min(100, current + 15);
                bin.put("fillLevel", next);
                bin.put("lastUpdated", "Just now (Simulated)");
                return ResponseEntity.ok(bin);
            }
        }
        return ResponseEntity.notFound().build();
    }
}
