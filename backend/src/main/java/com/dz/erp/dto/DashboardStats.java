package com.dz.erp.dto;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
public record DashboardStats(
    long totalContacts, 
    long totalContracts, 
    long activeTickets,
    BigDecimal monthlyRevenue,
    Map<String, Long> ticketsByStatus,
    Map<String, Long> contractsByType,
    List<MonthlyRevenue> revenueByMonth
) {}
