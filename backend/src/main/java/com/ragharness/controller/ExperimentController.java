package com.ragharness.controller;

import com.ragharness.dto.ExperimentRequest;
import com.ragharness.model.Experiment;
import com.ragharness.service.ExperimentService;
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
@RequestMapping("/api/experiments")
public class ExperimentController {

    private final ExperimentService service;

    public ExperimentController(ExperimentService service) {
        this.service = service;
    }

    @PostMapping
    public Experiment create(@Valid @RequestBody ExperimentRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<Experiment> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Experiment getById(@PathVariable String id) {
        return service.getById(id);
    }
}