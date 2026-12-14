
package com.ragharness.controller;

import com.ragharness.dto.EvaluationRunRequest;
import com.ragharness.model.EvaluationRun;
import com.ragharness.service.EvaluationRunService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(
    origins = {"http://localhost:5173", "https://rag-harness.vercel.app"},
    allowedHeaders = "*",
    methods = {
        RequestMethod.GET,
        RequestMethod.POST,
        RequestMethod.OPTIONS
    }
)
@RequestMapping("/api/evaluation-runs")
public class EvaluationRunController {

    private final EvaluationRunService service;

    public EvaluationRunController(EvaluationRunService service) {
        this.service = service;
    }

    @PostMapping
    public EvaluationRun create(
            @Valid @RequestBody EvaluationRunRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<EvaluationRun> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public EvaluationRun getById(@PathVariable String id) {
        return service.getById(id);
    }
}
