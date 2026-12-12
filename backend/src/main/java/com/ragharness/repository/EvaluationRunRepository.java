package com.ragharness.repository;

import com.ragharness.model.EvaluationRun;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EvaluationRunRepository
        extends JpaRepository<EvaluationRun, String> {
}