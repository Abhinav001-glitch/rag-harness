
package com.ragharness.controller;

import com.ragharness.client.PythonEngineClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
public class HealthController {

    private final PythonEngineClient pythonEngineClient;

    public HealthController(PythonEngineClient pythonEngineClient) {
        this.pythonEngineClient = pythonEngineClient;
    }

    // Java backend health check
    @GetMapping("/api/health")
    public Map<String, Object> healthCheck() {
        return Map.of(
                "status", "healthy",
                "service", "rag-harness-backend",
                "timestamp", Instant.now().toString()
        );
    }

    // Python AI engine health check
    @GetMapping("/api/ai/health")
    public Map<String, Object> aiHealthCheck() {
        return pythonEngineClient.healthCheck();
    }
}
