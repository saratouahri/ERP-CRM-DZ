package com.dz.erp.service;

import com.dz.erp.entity.Contact;
import com.dz.erp.exception.DuplicateResourceException;
import com.dz.erp.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ContactService {
    private final ContactRepository repo;

    public Page<Contact> findAll(Pageable p) {
        return repo.findAll(p);
    }

    @Transactional
    public Contact create(Contact c) {
        // Vérifier doublon email
        if (repo.findByEmail(c.getEmail()).isPresent()) {
            throw new DuplicateResourceException("Un contact avec cet email existe déjà : " + c.getEmail());
        }
        try {
            return repo.save(c);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("Email déjà enregistré dans la base");
        }
    }

    @Transactional
    public Contact update(Long id, Contact c) {
        Contact existing = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Contact non trouvé avec l'ID : " + id));

        // Vérifier que le nouvel email n'existe pas déjà (sauf si c'est le même)
        if (!existing.getEmail().equalsIgnoreCase(c.getEmail())) {
            if (repo.findByEmail(c.getEmail()).isPresent()) {
                throw new DuplicateResourceException("Un contact avec cet email existe déjà : " + c.getEmail());
            }
        }

        // Mise à jour sécurisée champ par champ
        existing.setFirstName(c.getFirstName());
        existing.setLastName(c.getLastName());
        existing.setEmail(c.getEmail());
        existing.setPhone(c.getPhone());
        existing.setStatus(c.getStatus());

        try {
            return repo.save(existing);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("Violation de contrainte unique sur l'email");
        }
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}