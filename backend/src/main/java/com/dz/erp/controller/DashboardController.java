package com.dz.erp.controller;

import com.dz.erp.dto.DashboardStats;
import com.dz.erp.service.DashboardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/dashboard")
@Slf4j
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService service;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> stats() {
        try {
            return ResponseEntity.ok(service.getStats());
        } catch (Exception e) {
            log.error("❌ Endpoint /dashboard/stats error: {}", e.getMessage());
            // Retourne stats vides au lieu de 500
            return ResponseEntity
                    .ok(new DashboardStats(0, 0, 0, java.math.BigDecimal.ZERO, Map.of(), Map.of(), List.of()));
        }
    }
}
