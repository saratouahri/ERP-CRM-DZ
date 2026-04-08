package com.dz.erp.entity;
import jakarta.persistence.*; import jakarta.validation.constraints.*; import lombok.Data; import lombok.EqualsAndHashCode;
import java.math.BigDecimal; import java.time.LocalDate; import java.util.ArrayList; import java.util.List;

@Data @EqualsAndHashCode(callSuper = true) @Entity @Table(name = "invoices")
public class Invoice extends BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @NotBlank @Column(unique = true, nullable = false) private String invoiceNumber;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "contact_id", nullable = false) private Contact contact;
    @NotNull private LocalDate issueDate; @NotNull private LocalDate dueDate;
    @Enumerated(EnumType.STRING) private Status status = Status.DRAFT;
    @Enumerated(EnumType.STRING) private TaxRate taxRate = TaxRate.TVA_19;
    @DecimalMin("0.0") private BigDecimal subtotal = BigDecimal.ZERO;
    @DecimalMin("0.0") private BigDecimal taxAmount = BigDecimal.ZERO;
    @DecimalMin("0.0") private BigDecimal total = BigDecimal.ZERO;
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, mappedBy = "invoice") private List<InvoiceItem> items = new ArrayList<>();
    private String notes; private String paymentMethod;
    public enum Status { DRAFT, SENT, PAID, OVERDUE, CANCELLED }
    public enum TaxRate { TVA_19("TVA 19%", new BigDecimal("0.19")), TVA_9("TVA 9%", new BigDecimal("0.09")), EXEMPT("Exonéré", BigDecimal.ZERO);
        private final String label; private final BigDecimal rate;
        TaxRate(String l, BigDecimal r) { this.label = l; this.rate = r; }
        public String getLabel() { return label; } public BigDecimal getRate() { return rate; }
    }
    public void calculateTotals() {
        this.subtotal = items.stream().map(InvoiceItem::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        this.taxAmount = subtotal.multiply(taxRate.getRate()).setScale(2, BigDecimal.ROUND_HALF_UP);
        this.total = subtotal.add(taxAmount).setScale(2, BigDecimal.ROUND_HALF_UP);
    }
}
