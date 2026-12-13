
package com.ragharness.dto;

import jakarta.validation.constraints.NotBlank;

public record RegressionReportRequest(

        @NotBlank(message = "Baseline evaluation run ID is required")
        String baselineEvaluationRunId,

        @NotBlank(message = "Candidate evaluation run ID is required")
        String candidateEvaluationRunId

) {}