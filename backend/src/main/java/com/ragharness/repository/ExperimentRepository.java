package com.ragharness.repository;

import com.ragharness.model.Experiment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExperimentRepository
        extends JpaRepository<Experiment, String> {
}