package com.dz.erp.repository;
import com.dz.erp.entity.Invoice; import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByInvoiceNumber(String number);
    boolean existsByInvoiceNumber(String number);
}
