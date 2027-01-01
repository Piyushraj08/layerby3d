package com.layerby.layerby3d;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

@RestController
public class AdminController {
    private final QuoteRepository repo;

    public AdminController(QuoteRepository repo) { this.repo = repo; }

    @GetMapping("/api/admin/quotes")
    public List<Quote> all() {
        return repo.findAll(Sort.by(Sort.Direction.DESC, "id"));
    }
}