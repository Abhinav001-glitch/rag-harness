package com.ragharness.dto;

import java.util.List;
import java.util.Map;

public record PythonDatasetEvaluationRequest(
        String dataset_id,
        List<Map<String, Object>> samples,
        int top_k
) {}