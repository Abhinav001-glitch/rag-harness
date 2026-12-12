
package com.ragharness.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "evaluation_datasets")
public class EvaluationDataset {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false)
    private String name;

    private String description;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<Map<String, Object>> samples;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public EvaluationDataset() {
    }

    public EvaluationDataset(String id, String name, String description,
                             List<Map<String, Object>> samples,
                             Instant createdAt) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.samples = samples;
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
    public String name() { return name; }
    public String description() { return description; }
    public List<Map<String, Object>> samples() { return samples; }
    public Instant createdAt() { return createdAt; }

    // JavaBean getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) {
        this.description = description;
    }

    public List<Map<String, Object>> getSamples() { return samples; }
    public void setSamples(List<Map<String, Object>> samples) {
        this.samples = samples;
    }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}