package com.smartwaste;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main Spring Boot Application Entry Point for Smart Waste Telemetry & Route Optimization.
 */
@SpringBootApplication
public class SmartWasteBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartWasteBackendApplication.class, args);
        System.out.println("==================================================");
        System.out.println("Smart Waste Backend Service Running on Port 8080");
        System.out.println("==================================================");
    }
}
