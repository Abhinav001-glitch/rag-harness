package com.ragharness.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;

public record RegressionReportRequest(
        @NotBlank(message = "Evaluation run ID is required")
        String evaluationRunId,

        @NotBlank(message = "Report status is required")
        String status,

        List<String> regressions,

        List<String> improvements,

        Map<String, Object> comparisons
) {}