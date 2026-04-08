package com.dz.erp.entity;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Entity @Table(name = "payments")
public class Payment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "invoice_id", nullable = false)
    private Invoice invoice;
    
    @NotNull private LocalDateTime paymentDate;
    @NotNull @DecimalMin("0.01") private BigDecimal amount;
    @NotBlank private String method; // VIREMENT, CCP, ESPECES, CHEQUE
    private String reference; // N° virement, n° chèque, etc.
    private String notes;
}
