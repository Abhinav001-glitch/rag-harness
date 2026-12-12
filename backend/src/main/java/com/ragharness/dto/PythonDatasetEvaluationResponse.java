package com.ragharness.dto;

import java.util.List;
import java.util.Map;

public record PythonDatasetEvaluationResponse(
        String status,
        String dataset_id,
        int total_samples,
        int completed_samples,
        Map<String, Double> aggregate_metrics,
        List<Map<String, Object>> results
) {}