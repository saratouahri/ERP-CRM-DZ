package com.dz.erp.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import com.dz.erp.entity.Invoice;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface DashboardRepository extends JpaRepository<Invoice, Long> {
    
    @Query(value = "SELECT COUNT(*) FROM contacts", nativeQuery = true)
    long countContacts();

    @Query(value = "SELECT COUNT(*) FROM contracts", nativeQuery = true)
    long countContracts();

    @Query(value = "SELECT COUNT(*) FROM tickets WHERE status IN ('OPEN', 'IN_PROGRESS')", nativeQuery = true)
    long countActiveTickets();

    @Query(value = "SELECT COALESCE(SUM(total), 0) FROM invoices WHERE EXTRACT(MONTH FROM issue_date) = EXTRACT(MONTH FROM CURRENT_DATE) AND EXTRACT(YEAR FROM issue_date) = EXTRACT(YEAR FROM CURRENT_DATE)", nativeQuery = true)
    BigDecimal currentMonthRevenue();

    @Query(value = "SELECT COALESCE(status, 'UNKNOWN'), COUNT(*) FROM tickets GROUP BY status", nativeQuery = true)
    List<Object[]> ticketsByStatus();

    @Query(value = "SELECT COALESCE(type, 'UNKNOWN'), COUNT(*) FROM contracts GROUP BY type", nativeQuery = true)
    List<Object[]> contractsByType();

    @Query(value = "SELECT CAST(EXTRACT(MONTH FROM issue_date) AS INTEGER) as m, COALESCE(SUM(total), 0) FROM invoices WHERE EXTRACT(YEAR FROM issue_date) = EXTRACT(YEAR FROM CURRENT_DATE) GROUP BY CAST(EXTRACT(MONTH FROM issue_date) AS INTEGER) ORDER BY m", nativeQuery = true)
    List<Object[]> monthlyRevenue();
}
