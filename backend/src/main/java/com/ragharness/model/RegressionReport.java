
package com.ragharness.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "regression_reports")
public class RegressionReport {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false, length = 36)
    private String evaluationRunId;

    @Column(nullable = false)
    private String status;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> regressions;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> improvements;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> comparisons;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public RegressionReport() {
    }

    public RegressionReport(String id, String evaluationRunId,
                            String status, List<String> regressions,
                            List<String> improvements,
                            Map<String, Object> comparisons,
                            Instant createdAt) {
        this.id = id;
        this.evaluationRunId = evaluationRunId;
        this.status = status;
        this.regressions = regressions;
        this.improvements = improvements;
        this.comparisons = comparisons;
        this.createdAt = createdAt;
    }

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    // Record-style accessors
    public String id() { return id; }
    public String evaluationRunId() { return evaluationRunId; }
    public String status() { return status; }
    public List<String> regressions() { return regressions; }
    public List<String> improvements() { return improvements; }
    public Map<String, Object> comparisons() { return comparisons; }
    public Instant createdAt() { return createdAt; }

    // JavaBean getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEvaluationRunId() { return evaluationRunId; }
    public void setEvaluationRunId(String evaluationRunId) {
        this.evaluationRunId = evaluationRunId;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public List<String> getRegressions() { return regressions; }
    public void setRegressions(List<String> regressions) {
        this.regressions = regressions;
    }

    public List<String> getImprovements() { return improvements; }
    public void setImprovements(List<String> improvements) {
        this.improvements = improvements;
    }

    public Map<String, Object> getComparisons() { return comparisons; }
    public void setComparisons(Map<String, Object> comparisons) {
        this.comparisons = comparisons;
    }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}