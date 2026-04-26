package com.binomi.colocation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@SpringBootApplication
@EnableMongoRepositories(basePackages = "com.binomi.colocation.repository")

public class ColocationBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(ColocationBackendApplication.class, args);
    }
}
