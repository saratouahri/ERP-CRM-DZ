package com.dz.erp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import com.fasterxml.jackson.annotation.JsonIgnore; // ← AJOUTER CET IMPORT
import lombok.Data;
import java.math.BigDecimal;

@Data
@Entity
@Table(name = "invoice_items")
public class InvoiceItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invoice_id", nullable = false)
    @JsonIgnore // ← EMPÊCHE LA RÉCURSION INFINIE LORS DE LA SÉRIALISATION JSON
    private Invoice invoice;

    @NotBlank
    private String description;
    @NotNull
    @DecimalMin("0.1")
    private BigDecimal quantity;
    @NotNull
    @DecimalMin("0.0")
    private BigDecimal unitPrice;
    private String unit;

    @Transient
    public BigDecimal getTotal() {
        return quantity.multiply(unitPrice).setScale(2, BigDecimal.ROUND_HALF_UP);
    }
}