package com.ragharness.service;

import com.ragharness.dto.ExperimentRequest;
import com.ragharness.exception.ResourceNotFoundException;
import com.ragharness.model.Experiment;
import com.ragharness.repository.ExperimentRepository;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ExperimentService {

    private final ExperimentRepository experimentRepository;

    public ExperimentService(ExperimentRepository experimentRepository) {
        this.experimentRepository = experimentRepository;
    }

    public Experiment create(ExperimentRequest request) {

        Experiment experiment = new Experiment(
                UUID.randomUUID().toString(),
                request.name(),
                request.description(),
                request.configuration() == null
                        ? Map.of()
                        : Map.copyOf(request.configuration()),
                Instant.now()
        );

        return experimentRepository.save(experiment);
    }

    public List<Experiment> getAll() {
        return experimentRepository.findAll();
    }

    public Experiment getById(String id) {

        return experimentRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Experiment not found: " + id
                        )
                );
    }
}