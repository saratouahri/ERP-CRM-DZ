package com.dz.erp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;
import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "contracts")
public class Contract extends BaseEntity {
    @NotBlank(message = "Le titre est requis")
    private String title;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contact_id")
    @JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" }) // ← AJOUTER CETTE LIGNE
    private Contact contact;
    @NotNull
    private LocalDate startDate;
    private LocalDate endDate;
    @NotBlank
    private String type; // ex: "ABONNEMENT", "MAINTENANCE", "PRESTATION"
    @Enumerated(EnumType.STRING)
    private Status status = Status.DRAFT;
    @DecimalMin(value = "0.0", inclusive = true)
    private BigDecimal amount;

    public enum Status {
        DRAFT, ACTIVE, EXPIRED, CANCELLED
    }
}
