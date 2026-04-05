package com.dz.erp.service;
import com.dz.erp.entity.Contract;
import com.dz.erp.repository.ContractRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service @RequiredArgsConstructor
public class ContractService {
    private final ContractRepository repo;
    public Page<Contract> findAll(Pageable p) { return repo.findAll(p); }
    @Transactional public Contract create(Contract c) { return repo.save(c); }
    @Transactional public Contract update(Long id, Contract c) {
        Contract ex = repo.findById(id).orElseThrow(() -> new RuntimeException("Contrat non trouvé"));
        ex.setTitle(c.getTitle()); ex.setStartDate(c.getStartDate()); ex.setEndDate(c.getEndDate());
        ex.setType(c.getType()); ex.setStatus(c.getStatus()); ex.setAmount(c.getAmount());
        if(c.getContact() != null) ex.setContact(c.getContact());
        return repo.save(ex);
    }
    public void delete(Long id) { repo.deleteById(id); }
}
