package com.dz.erp.controller;
import com.dz.erp.entity.Contract;
import com.dz.erp.service.ContractService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController @RequestMapping("/contracts") @RequiredArgsConstructor
public class ContractController {
    private final ContractService service;
    @GetMapping public ResponseEntity<Page<Contract>> list(Pageable p) { return ResponseEntity.ok(service.findAll(p)); }
    @PostMapping public ResponseEntity<?> create(@Valid @RequestBody Contract c) {
        try { return ResponseEntity.status(201).body(service.create(c)); }
        catch(Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }
    @PutMapping("/{id}") public ResponseEntity<?> update(@PathVariable Long id, @Valid @RequestBody Contract c) {
        try { return ResponseEntity.ok(service.update(id, c)); }
        catch(Exception e) { return ResponseEntity.badRequest().body(Map.of("error", e.getMessage())); }
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
