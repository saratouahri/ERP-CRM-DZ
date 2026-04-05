package com.dz.erp.service;
import com.dz.erp.entity.Workflow;
import com.dz.erp.repository.WorkflowRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service @RequiredArgsConstructor
public class WorkflowService {
    private final WorkflowRepository repo;
    public Page<Workflow> findAll(Pageable p) { return repo.findAll(p); }
    @Transactional public Workflow create(Workflow w) { return repo.save(w); }
    @Transactional public Workflow update(Long id, Workflow w) {
        Workflow ex = repo.findById(id).orElseThrow(() -> new RuntimeException("Workflow non trouvé"));
        ex.setName(w.getName()); ex.setDescription(w.getDescription());
        ex.setEntityType(w.getEntityType()); ex.setStepsJson(w.getStepsJson()); ex.setActive(w.isActive());
        return repo.save(ex);
    }
    public void delete(Long id) { repo.deleteById(id); }
}
