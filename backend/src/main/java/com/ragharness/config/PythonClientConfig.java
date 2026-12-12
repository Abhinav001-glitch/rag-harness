package com.ragharness.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class PythonClientConfig {

    @Bean
    public RestClient pythonRestClient(
            @Value("${ai.engine.base-url}") String baseUrl) {

        return RestClient.builder().baseUrl(baseUrl).build();
    }
}