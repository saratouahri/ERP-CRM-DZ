package com.dz.erp.controller;

import com.dz.erp.entity.Invoice;
import com.dz.erp.service.InvoiceService;
import com.dz.erp.service.PdfService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/invoices")
@Slf4j
public class InvoiceController {
    private final InvoiceService service;
    private final PdfService pdfService;

    public InvoiceController(InvoiceService service, PdfService pdfService) {
        this.service = service;
        this.pdfService = pdfService;
    }

    @GetMapping
    public ResponseEntity<Page<Invoice>> list(Pageable p) {
        return ResponseEntity.ok(service.findAll(p));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Invoice> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.findAll(Pageable.unpaged()).getContent().stream()
            .filter(i -> i.getId().equals(id)).findFirst()
            .orElseThrow(() -> new RuntimeException("Facture non trouvée")));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody Invoice inv) {
        try { return ResponseEntity.status(201).body(service.create(inv)); }
        catch(Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Invoice inv) {
        try { return ResponseEntity.ok(service.update(id, inv)); }
        catch(Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<?> downloadPdf(@PathVariable Long id) {
        try {
            Invoice inv = service.findAll(Pageable.unpaged()).getContent().stream()
                .filter(i -> i.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Facture non trouvée"));
            
            byte[] pdf = pdfService.generateInvoicePdf(inv);
            
            return ResponseEntity.ok()
                .header("Content-Type", "application/pdf")
                .header("Content-Disposition", "attachment; filename=\"" + inv.getInvoiceNumber() + ".pdf\"")
                .body(pdf);
        } catch (Exception e) {
            log.error("❌ Erreur PDF facture {}: {}", id, e.getMessage(), e);
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Erreur génération PDF", "details", e.getMessage()));
        }
    }
}
