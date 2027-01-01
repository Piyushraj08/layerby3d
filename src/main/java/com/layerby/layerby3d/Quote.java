package com.layerby.layerby3d;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.Instant;
import org.hibernate.annotations.CreationTimestamp;

@Entity
public class Quote {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank @Size(max = 100)
    private String name;

    @NotBlank @Email @Size(max = 150)
    private String email;

    @NotBlank @Size(max = 2000) @Column(length = 2000)
    private String message;

    @NotBlank @Size(max = 20)
    private String phone;

    @Size(max = 60)
    private String service;

    @CreationTimestamp
    private Instant createdAt;

    public Long getId() { return id; }
    public Instant getCreatedAt() { return createdAt; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getMessage() { return message; }
    public void setName(String name) { this.name = name; }
    public String getPhone() { return phone; }
    public String getService() { return service; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setService(String service) { this.service = service; }
    public void setEmail(String email) { this.email = email; }
    public void setMessage(String message) { this.message = message; }
}