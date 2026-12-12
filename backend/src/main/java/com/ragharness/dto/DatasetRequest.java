package com.ragharness.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;

public record DatasetRequest(
        @NotBlank(message = "Dataset name is required")
        String name,

        String description,

        @NotEmpty(message = "Dataset samples cannot be empty")
        List<Map<String, Object>> samples
) {}