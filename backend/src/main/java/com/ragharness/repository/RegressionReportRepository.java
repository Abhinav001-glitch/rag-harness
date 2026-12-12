package com.ragharness.repository;

import com.ragharness.model.RegressionReport;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RegressionReportRepository
        extends JpaRepository<RegressionReport, String> {
}