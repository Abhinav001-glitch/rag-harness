
package com.ragharness.service;

import com.ragharness.dto.RegressionReportRequest;
import com.ragharness.exception.ResourceNotFoundException;
import com.ragharness.model.EvaluationRun;
import com.ragharness.model.RegressionReport;
import com.ragharness.repository.EvaluationRunRepository;
import com.ragharness.repository.RegressionReportRepository;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class RegressionReportService {

    private final RegressionReportRepository regressionReportRepository;
    private final EvaluationRunRepository evaluationRunRepository;

    private static final List<String> VALID_METRICS = List.of(
            "precision@5",
            "recall@5",
            "mrr",
            "ndcg@5",
            "faithfulness",
            "answer_relevance",
            "answer_correctness"
    );

    private static final double TOLERANCE = 0.05;

    public RegressionReportService(
            RegressionReportRepository regressionReportRepository,
            EvaluationRunRepository evaluationRunRepository) {

        this.regressionReportRepository = regressionReportRepository;
        this.evaluationRunRepository = evaluationRunRepository;
    }

    public RegressionReport create(RegressionReportRequest request) {

        if (request.baselineEvaluationRunId().equals(
                request.candidateEvaluationRunId())) {
            throw new IllegalArgumentException(
                    "Baseline and candidate runs must be different."
            );
        }

        EvaluationRun baseline = evaluationRunRepository
                .findById(request.baselineEvaluationRunId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Baseline evaluation run not found."
                ));

        EvaluationRun candidate = evaluationRunRepository
                .findById(request.candidateEvaluationRunId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Candidate evaluation run not found."
                ));

        if (!"COMPLETED".equalsIgnoreCase(baseline.status())
                || !"COMPLETED".equalsIgnoreCase(candidate.status())) {
            throw new IllegalArgumentException(
                    "Both evaluation runs must be completed."
            );
        }

        if (!baseline.datasetId().equals(candidate.datasetId())) {
            throw new IllegalArgumentException(
                    "Both evaluation runs must use the same dataset."
            );
        }

        Map<String, Double> baselineMetrics = baseline.metrics();
        Map<String, Double> candidateMetrics = candidate.metrics();

        if (baselineMetrics == null || baselineMetrics.isEmpty()
                || candidateMetrics == null || candidateMetrics.isEmpty()) {
            throw new IllegalArgumentException(
                    "Both evaluation runs must contain metrics."
            );
        }

        List<String> regressions = new ArrayList<>();
        List<String> improvements = new ArrayList<>();
        List<String> incompleteMetrics = new ArrayList<>();

        Map<String, Object> comparisons = new LinkedHashMap<>();

        for (String metric : VALID_METRICS) {

            Double baselineValue = baselineMetrics.get(metric);
            Double candidateValue = candidateMetrics.get(metric);

            if (baselineValue == null || candidateValue == null) {
                incompleteMetrics.add(metric);

                comparisons.put(metric, Map.of(
                        "status", "not_compared",
                        "reason", "Metric is missing from one evaluation run."
                ));

                continue;
            }

            validateMetric(metric, baselineValue);
            validateMetric(metric, candidateValue);

            double delta = candidateValue - baselineValue;

            boolean isRegression = delta < -TOLERANCE;
            boolean isImprovement = delta > 0;

            String status;

            if (isRegression) {
                status = "regression";
                regressions.add(metric);
            } else if (isImprovement) {
                status = "improvement";
                improvements.add(metric);
            } else {
                status = "stable";
            }

            Map<String, Object> comparison = new LinkedHashMap<>();

            comparison.put("baseline", baselineValue);
            comparison.put("candidate", candidateValue);
            comparison.put("current", candidateValue);
            comparison.put("delta", delta);
            comparison.put("change", delta);
            comparison.put("direction", "higher");
            comparison.put("tolerance", TOLERANCE);
            comparison.put("status", status);

            comparisons.put(metric, comparison);
        }

        String overallStatus;

        if (!regressions.isEmpty()) {
            overallStatus = "regression";
        } else if (!incompleteMetrics.isEmpty()) {
            overallStatus = "incomplete";
        } else {
            overallStatus = "passed";
        }

        comparisons.put("_metadata", Map.of(
                "baselineEvaluationRunId", baseline.id(),
                "candidateEvaluationRunId", candidate.id(),
                "datasetId", candidate.datasetId(),
                "incompleteMetrics", incompleteMetrics
        ));

        RegressionReport report = new RegressionReport(
                UUID.randomUUID().toString(),
                candidate.id(),
                overallStatus,
                List.copyOf(regressions),
                List.copyOf(improvements),
                comparisons,
                Instant.now()
        );

        return regressionReportRepository.save(report);
    }

    private void validateMetric(String metric, double value) {

        if (!Double.isFinite(value) || value < 0 || value > 1) {
            throw new IllegalArgumentException(
                    "Invalid value for metric: " + metric
            );
        }
    }

    public List<RegressionReport> getAll() {
        return regressionReportRepository.findAll();
    }

    public RegressionReport getById(String id) {

        return regressionReportRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Regression report not found: " + id
                        )
                );
    }
}
