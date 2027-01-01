package com.layerby.layerby3d;

import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class QuoteMailer {
    @Value("${RESEND_API_KEY:}") private String key;
    @Value("${OWNER_EMAIL:}") private String owner;

    public void send(Quote q) {
        if (key.isBlank() || owner.isBlank()) return;
        try {
            RestClient.create().post()
                    .uri("https://api.resend.com/emails")
                    .header("Authorization", "Bearer " + key)
                    .body(Map.of(
                            "from", "onboarding@resend.dev",
                            "to", owner,
                            "reply_to", q.getEmail(),
                            "subject", "New quote request",
                            "text", q.getName() + " (" + q.getEmail() + ")\n\n" + q.getMessage()))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            System.out.println("Email failed: " + e.getMessage());
        }
    }
}