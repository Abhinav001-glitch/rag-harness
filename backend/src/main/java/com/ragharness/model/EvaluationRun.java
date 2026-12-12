
package com.ragharness.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "evaluation_runs")
public class EvaluationRun {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false, length = 36)
    private String experimentId;

    @Column(nullable = false, length = 36)
    private String datasetId;

    private String status;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Double> metrics;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public EvaluationRun() {
    }

    public EvaluationRun(String id, String experimentId, String datasetId,
                         String status, Map<String, Double> metrics,
                         Instant createdAt) {
        this.id = id;
        this.experimentId = experimentId;
        this.datasetId = datasetId;
        this.status = status;
        this.metrics = metrics;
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
    public String experimentId() { return experimentId; }
    public String datasetId() { return datasetId; }
    public String status() { return status; }
    public Map<String, Double> metrics() { return metrics; }
    public Instant createdAt() { return createdAt; }

    // JavaBean getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getExperimentId() { return experimentId; }
    public void setExperimentId(String experimentId) {
        this.experimentId = experimentId;
    }

    public String getDatasetId() { return datasetId; }
    public void setDatasetId(String datasetId) {
        this.datasetId = datasetId;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Map<String, Double> getMetrics() { return metrics; }
    public void setMetrics(Map<String, Double> metrics) {
        this.metrics = metrics;
    }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
