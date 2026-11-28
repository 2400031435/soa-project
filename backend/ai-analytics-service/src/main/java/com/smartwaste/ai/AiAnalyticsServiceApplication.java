package com.smartwaste.ai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.web.client.RestTemplate;

@SpringBootApplication
@EnableDiscoveryClient
public class AiAnalyticsServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiAnalyticsServiceApplication.class, args);
        System.out.println("==================================================");
        System.out.println("🚀 AI Analytics & Route Solver Microservice running on Port 8085");
        System.out.println("==================================================");
    }

    @Bean
    @LoadBalanced
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
