package com.ragharness.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.Map;

public record ExperimentRequest(
        @NotBlank(message = "Experiment name is required")
        String name,

        String description,

        Map<String, Object> configuration
) {}