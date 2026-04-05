package com.dz.erp.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data @EqualsAndHashCode(callSuper = true)
@Entity @Table(name = "workflows")
public class Workflow extends BaseEntity {
    @NotBlank(message = "Le nom est requis") private String name;
    private String description;
    @NotBlank private String entityType; // "CONTACT", "TICKET", "CONTRACT"
    @Column(columnDefinition = "TEXT")
    private String stepsJson; // ex: [{"step":"validate","role":"admin"}]
    @Column(nullable = false) private boolean active = true;
}
