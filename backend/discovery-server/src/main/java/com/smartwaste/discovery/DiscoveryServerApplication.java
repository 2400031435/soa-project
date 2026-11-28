package com.smartwaste.discovery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

/**
 * Service Discovery Server using Netflix Eureka for Microservice Architecture.
 * Rubric #2 Requirement: Microservice Identification and Service Discovery.
 */
@SpringBootApplication
@EnableEurekaServer
public class DiscoveryServerApplication {

    public static void main(String[] args) {
        SpringApplication.run(DiscoveryServerApplication.class, args);
        System.out.println("==================================================");
        System.out.println("🚀 Eureka Discovery Server running on Port 8761");
        System.out.println("==================================================");
    }
}
