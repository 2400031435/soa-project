package com.smartwaste.bin;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class BinServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(BinServiceApplication.class, args);
        System.out.println("==================================================");
        System.out.println(" Bin Inventory Microservice running on Port 8082");
        System.out.println("==================================================");
    }
}
