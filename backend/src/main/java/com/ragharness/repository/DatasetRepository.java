package com.ragharness.repository;

import com.ragharness.model.EvaluationDataset;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DatasetRepository
        extends JpaRepository<EvaluationDataset, String> {
}