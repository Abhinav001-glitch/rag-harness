package com.ragharness.service;

import com.ragharness.dto.DatasetRequest;
import com.ragharness.exception.ResourceNotFoundException;
import com.ragharness.model.EvaluationDataset;
import com.ragharness.repository.DatasetRepository;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class DatasetService {

    private final DatasetRepository datasetRepository;

    public DatasetService(DatasetRepository datasetRepository) {
        this.datasetRepository = datasetRepository;
    }

    public EvaluationDataset create(DatasetRequest request) {

        EvaluationDataset dataset = new EvaluationDataset(
                UUID.randomUUID().toString(),
                request.name(),
                request.description(),
                List.copyOf(request.samples()),
                Instant.now()
        );

        return datasetRepository.save(dataset);
    }

    public List<EvaluationDataset> getAll() {
        return datasetRepository.findAll();
    }

    public EvaluationDataset getById(String id) {

        return datasetRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Dataset not found: " + id
                        )
                );
    }
    public void delete(String id) {
        EvaluationDataset dataset = getById(id);
        datasetRepository.delete(dataset);
    }
}
