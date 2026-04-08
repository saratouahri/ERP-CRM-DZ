package com.dz.erp.service;
import com.dz.erp.entity.*;
import com.dz.erp.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class PaymentService {
    private final PaymentRepository paymentRepo;
    private final InvoiceRepository invoiceRepo;
    
    public List<Payment> findByInvoice(Long invoiceId) { return paymentRepo.findByInvoiceId(invoiceId); }
    
    @Transactional public Payment create(Payment p) {
        // Charger facture
        Invoice inv = invoiceRepo.findById(p.getInvoice().getId())
            .orElseThrow(() -> new RuntimeException("Facture non trouvée"));
        p.setInvoice(inv);
        if (p.getPaymentDate() == null) p.setPaymentDate(LocalDateTime.now());
        Payment saved = paymentRepo.save(p);
        // Mettre à jour statut facture si totalement payée
        BigDecimal paid = paymentRepo.findByInvoiceId(inv.getId()).stream()
            .map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (paid.compareTo(inv.getTotal()) >= 0) {
            inv.setStatus(Invoice.Status.PAID);
            invoiceRepo.save(inv);
        }
        return saved;
    }
    
    public void delete(Long id) { paymentRepo.deleteById(id); }
}
