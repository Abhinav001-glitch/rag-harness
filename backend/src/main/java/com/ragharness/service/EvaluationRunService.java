
package com.ragharness.service;

import com.ragharness.client.PythonEngineClient;
import com.ragharness.dto.EvaluationRunRequest;
import com.ragharness.dto.PythonDatasetEvaluationRequest;
import com.ragharness.dto.PythonDatasetEvaluationResponse;
import com.ragharness.exception.ResourceNotFoundException;
import com.ragharness.model.EvaluationDataset;
import com.ragharness.model.EvaluationRun;
import com.ragharness.repository.EvaluationRunRepository;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class EvaluationRunService {

    private final EvaluationRunRepository evaluationRunRepository;
    private final ExperimentService experimentService;
    private final DatasetService datasetService;
    private final PythonEngineClient pythonEngineClient;

    public EvaluationRunService(
            EvaluationRunRepository evaluationRunRepository,
            ExperimentService experimentService,
            DatasetService datasetService,
            PythonEngineClient pythonEngineClient) {

        this.evaluationRunRepository = evaluationRunRepository;
        this.experimentService = experimentService;
        this.datasetService = datasetService;
        this.pythonEngineClient = pythonEngineClient;
    }

    public EvaluationRun create(EvaluationRunRequest request) {

        experimentService.getById(request.experimentId());

        EvaluationDataset dataset =
                datasetService.getById(request.datasetId());

        List<Map<String, Object>> samples = dataset.getSamples();

        if (samples == null || samples.isEmpty()) {
            throw new IllegalArgumentException(
                    "Evaluation dataset must contain at least one sample."
            );
        }

        EvaluationRun run = new EvaluationRun(
                UUID.randomUUID().toString(),
                request.experimentId(),
                request.datasetId(),
                "RUNNING",
                Map.of(),
                Instant.now()
        );

        run = evaluationRunRepository.save(run);

        try {

            PythonDatasetEvaluationRequest pythonRequest =
                    new PythonDatasetEvaluationRequest(
                            dataset.getId(),
                            samples,
                            5
                    );

            PythonDatasetEvaluationResponse response =
                    pythonEngineClient.evaluateDataset(pythonRequest);

            if (!"success".equalsIgnoreCase(response.status())
                    || response.completed_samples() != response.total_samples()
                    || response.total_samples() != samples.size()) {

                throw new IllegalStateException(
                        "Python evaluation did not complete successfully."
                );
            }

            Map<String, Double> metrics =
                    Map.copyOf(response.aggregate_metrics());

            metrics.forEach((key, value) -> {
                if (key == null || key.isBlank()
                        || value == null || !Double.isFinite(value)
                        || value < 0 || value > 1) {

                    throw new IllegalStateException(
                            "Python returned invalid evaluation metrics."
                    );
                }
            });

            run.setMetrics(metrics);
            run.setStatus("COMPLETED");

        } catch (Exception ex) {

            run.setStatus("FAILED");

            evaluationRunRepository.save(run);

            throw new IllegalStateException(
                    "Evaluation run failed. Check Python AI Engine logs.",
                    ex
            );
        }

        return evaluationRunRepository.save(run);
    }

    public List<EvaluationRun> getAll() {
        return evaluationRunRepository.findAll();
    }

    public EvaluationRun getById(String id) {
        return evaluationRunRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Evaluation run not found: " + id
                        )
                );
    }
}