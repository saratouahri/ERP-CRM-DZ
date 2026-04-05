package com.dz.erp.repository;
import com.dz.erp.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByStatus(Ticket.Status status);
    List<Ticket> findByAssignedTo(String assignedTo);
}
