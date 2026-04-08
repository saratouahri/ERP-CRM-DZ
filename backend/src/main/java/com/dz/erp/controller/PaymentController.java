package com.dz.erp.controller;
import com.dz.erp.entity.Payment;
import com.dz.erp.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController @RequestMapping("/payments") @RequiredArgsConstructor
public class PaymentController {
    private final PaymentService service;
    
    @GetMapping("/invoice/{invoiceId}") public ResponseEntity<List<Payment>> byInvoice(@PathVariable Long invoiceId) {
        return ResponseEntity.ok(service.findByInvoice(invoiceId));
    }
    @PostMapping public ResponseEntity<?> create(@Valid @RequestBody Payment p) {
        try { return ResponseEntity.status(201).body(service.create(p)); }
        catch(Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
