package com.example.cubegame;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CubeGameApplication {
    public static void main(String[] args) {
        SpringApplication.run(CubeGameApplication.class, args);
    }
}
