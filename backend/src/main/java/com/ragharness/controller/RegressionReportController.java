package com.ragharness.controller;

import com.ragharness.dto.RegressionReportRequest;
import com.ragharness.model.RegressionReport;
import com.ragharness.service.RegressionReportService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/regression-reports")
@CrossOrigin(
    origins = {"http://localhost:5173", "https://rag-harness.vercel.app"},
    allowedHeaders = "*",
    methods = {
        RequestMethod.GET,
        RequestMethod.POST,
        RequestMethod.OPTIONS
    }
)
public class RegressionReportController {

    private final RegressionReportService service;

    public RegressionReportController(RegressionReportService service) {
        this.service = service;
    }

    @PostMapping
    public RegressionReport create(
            @Valid @RequestBody RegressionReportRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<RegressionReport> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public RegressionReport getById(@PathVariable String id) {
        return service.getById(id);
    }
}