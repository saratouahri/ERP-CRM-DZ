package com.dz.erp.service;
import com.dz.erp.entity.Ticket;
import com.dz.erp.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;

@Service @RequiredArgsConstructor
public class TicketService {
    private final TicketRepository repo;
    public Page<Ticket> findAll(Pageable p) { return repo.findAll(p); }
    @Transactional public Ticket create(Ticket t) { return repo.save(t); }
    @Transactional public Ticket update(Long id, Ticket t) {
        Ticket ex = repo.findById(id).orElseThrow(() -> new RuntimeException("Ticket non trouvé"));
        ex.setSubject(t.getSubject()); ex.setDescription(t.getDescription());
        ex.setPriority(t.getPriority()); ex.setStatus(t.getStatus()); ex.setAssignedTo(t.getAssignedTo());
        if(t.getStatus() == Ticket.Status.RESOLVED && ex.getResolvedAt() == null) {
            ex.setResolvedAt(LocalDateTime.now());
        }
        return repo.save(ex);
    }
    public void delete(Long id) { repo.deleteById(id); }
}
