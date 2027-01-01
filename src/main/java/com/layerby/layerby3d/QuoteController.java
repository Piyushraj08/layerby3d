package com.layerby.layerby3d;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quotes")
public class QuoteController {
    private final QuoteRepository repo;

    private final QuoteMailer mailer;

    public QuoteController(QuoteRepository repo, QuoteMailer mailer) {
        this.repo = repo;
        this.mailer = mailer;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void create(@Valid @RequestBody Quote quote) {
        repo.save(quote);
        mailer.send(quote);
    }
}