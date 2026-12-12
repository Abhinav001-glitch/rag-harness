package com.ragharness.service;

import com.ragharness.dto.RegressionReportRequest;
import com.ragharness.exception.ResourceNotFoundException;
import com.ragharness.model.RegressionReport;
import com.ragharness.repository.RegressionReportRepository;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class RegressionReportService {

    private final RegressionReportRepository regressionReportRepository;

    private final EvaluationRunService evaluationRunService;

    private static final Set<String> VALID_STATUSES =
            Set.of("passed", "regression", "incomplete");

    public RegressionReportService(
            RegressionReportRepository regressionReportRepository,
            EvaluationRunService evaluationRunService) {

        this.regressionReportRepository = regressionReportRepository;
        this.evaluationRunService = evaluationRunService;
    }

    public RegressionReport create(RegressionReportRequest request) {

        // Verify that evaluation run exists
        evaluationRunService.getById(request.evaluationRunId());

        // Validate report status
        if (!VALID_STATUSES.contains(request.status())) {
            throw new IllegalArgumentException(
                    "Status must be passed, regression or incomplete."
            );
        }

        RegressionReport report = new RegressionReport(
                UUID.randomUUID().toString(),
                request.evaluationRunId(),
                request.status(),
                request.regressions() == null
                        ? List.of()
                        : List.copyOf(request.regressions()),
                request.improvements() == null
                        ? List.of()
                        : List.copyOf(request.improvements()),
                request.comparisons() == null
                        ? Map.of()
                        : Map.copyOf(request.comparisons()),
                Instant.now()
        );

        return regressionReportRepository.save(report);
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