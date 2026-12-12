package com.ragharness.dto;

import jakarta.validation.constraints.NotBlank;

public record EvaluationRunRequest(

        @NotBlank(message = "Experiment ID is required")
        String experimentId,

        @NotBlank(message = "Dataset ID is required")
        String datasetId

) {}