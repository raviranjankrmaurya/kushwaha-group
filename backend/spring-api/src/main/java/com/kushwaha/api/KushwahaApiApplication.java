package com.kushwaha.api;

import com.kushwaha.api.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
@EnableScheduling
public class KushwahaApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(KushwahaApiApplication.class, args);
    }
}
