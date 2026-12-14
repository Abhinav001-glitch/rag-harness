
package com.ragharness.controller;

import com.ragharness.dto.DatasetRequest;
import com.ragharness.model.EvaluationDataset;
import com.ragharness.service.DatasetService;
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
        RequestMethod.DELETE,
        RequestMethod.OPTIONS
    }
)
@RequestMapping("/api/datasets")
public class DatasetController {

    private final DatasetService service;

    public DatasetController(DatasetService service) {
        this.service = service;
    }

    @PostMapping
    public EvaluationDataset create(
            @Valid @RequestBody DatasetRequest request) {
        return service.create(request);
    }

    @GetMapping
    public List<EvaluationDataset> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public EvaluationDataset getById(@PathVariable String id) {
        return service.getById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        service.delete(id);
    }
}
