package com.dz.erp.repository;
import com.dz.erp.entity.InvoiceItem; import org.springframework.data.jpa.repository.JpaRepository;
public interface InvoiceItemRepository extends JpaRepository<InvoiceItem, Long> {}
