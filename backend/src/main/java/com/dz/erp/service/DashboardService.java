package com.dz.erp.service;
import com.dz.erp.dto.DashboardStats;
import com.dz.erp.dto.MonthlyRevenue;
import com.dz.erp.repository.DashboardRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service @RequiredArgsConstructor
public class DashboardService {
    private final DashboardRepository repo;

    @Transactional(readOnly = true)
    public DashboardStats getStats() {
        try {
            Map<String, Long> tStatus = safeGroup(repo.ticketsByStatus());
            Map<String, Long> cType = safeGroup(repo.contractsByType());
            List<MonthlyRevenue> mRev = safeMonthlyRevenue(repo.monthlyRevenue());
            
            return new DashboardStats(
                repo.countContacts(), 
                repo.countContracts(), 
                repo.countActiveTickets(),
                repo.currentMonthRevenue() != null ? repo.currentMonthRevenue() : BigDecimal.ZERO,
                tStatus, cType, mRev
            );
        } catch (Exception e) {
            log.error("❌ Erreur dashboard stats: {}", e.getMessage(), e);
            // Retourne des stats vides au lieu de crasher
            return new DashboardStats(0, 0, 0, BigDecimal.ZERO, Map.of(), Map.of(), List.of());
        }
    }
    
    private Map<String, Long> safeGroup(List<Object[]> rows) {
        if (rows == null) return Map.of();
        return rows.stream()
            .filter(r -> r[0] != null)
            .collect(Collectors.toMap(
                r -> r[0].toString(), 
                r -> r[1] instanceof Number ? ((Number)r[1]).longValue() : 0L,
                (a,b) -> a + b
            ));
    }
    
    private List<MonthlyRevenue> safeMonthlyRevenue(List<Object[]> rows) {
        if (rows == null) return List.of();
        return rows.stream()
            .filter(r -> r[0] != null && r[1] != null)
            .map(r -> new MonthlyRevenue(
                ((Number)r[0]).intValue(), 
                r[1] instanceof BigDecimal ? (BigDecimal)r[1] : BigDecimal.valueOf(((Number)r[1]).doubleValue())
            ))
            .collect(Collectors.toList());
    }
}
