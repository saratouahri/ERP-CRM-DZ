package com.dz.erp.service;
import com.dz.erp.entity.*; import com.dz.erp.repository.*;
import lombok.RequiredArgsConstructor; import org.springframework.data.domain.Page; import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service; import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;

@Service @RequiredArgsConstructor public class InvoiceService {
    private final InvoiceRepository invoiceRepo; private final ContactRepository contactRepo;
    private String generateNumber() { return String.format("FAC-%d-%04d", LocalDate.now().getYear(), (int)(invoiceRepo.count()+1)); }
    public Page<Invoice> findAll(Pageable p) { return invoiceRepo.findAll(p); }
    @Transactional public Invoice create(Invoice inv) {
        if (inv.getInvoiceNumber()==null || inv.getInvoiceNumber().isEmpty()) inv.setInvoiceNumber(generateNumber());
        if (inv.getContact()!=null && inv.getContact().getId()!=null) inv.setContact(contactRepo.findById(inv.getContact().getId()).orElseThrow(()->new RuntimeException("Contact non trouvé")));
        for (InvoiceItem item : inv.getItems()) item.setInvoice(inv);
        inv.calculateTotals();
        if (inv.getIssueDate()==null) inv.setIssueDate(LocalDate.now());
        if (inv.getDueDate()==null) inv.setDueDate(inv.getIssueDate().plusDays(30));
        return invoiceRepo.save(inv);
    }
    @Transactional public Invoice update(Long id, Invoice inv) {
        Invoice ex = invoiceRepo.findById(id).orElseThrow(()->new RuntimeException("Facture non trouvée"));
        ex.setContact(inv.getContact()!=null?inv.getContact():ex.getContact()); ex.setIssueDate(inv.getIssueDate()); ex.setDueDate(inv.getDueDate());
        ex.setStatus(inv.getStatus()); ex.setTaxRate(inv.getTaxRate()); ex.setNotes(inv.getNotes()); ex.setPaymentMethod(inv.getPaymentMethod());
        ex.getItems().clear(); for (InvoiceItem item : inv.getItems()) { item.setInvoice(ex); ex.getItems().add(item); }
        ex.calculateTotals(); return invoiceRepo.save(ex);
    }
    public void delete(Long id) { invoiceRepo.deleteById(id); }
}
