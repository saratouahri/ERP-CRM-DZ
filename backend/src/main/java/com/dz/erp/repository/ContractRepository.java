package com.dz.erp.repository;
import com.dz.erp.entity.Contract;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ContractRepository extends JpaRepository<Contract, Long> {
    List<Contract> findByContactId(Long contactId);
    List<Contract> findByStatus(Contract.Status status);
}
