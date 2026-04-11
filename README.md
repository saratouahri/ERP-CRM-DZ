# ERP/CRM - Secteur Public Algérien

Plateforme de gestion enterprise conçue pour les besoins spécifiques des organismes publics.

## Présentation

Ce projet démontre une maîtrise complète du développement d'applications web professionnelles, avec une architecture modulaire, sécurisée et adaptée aux contraintes du secteur public .

## Fonctionnalités

### Gestion des Contacts (CRM)
- Fiche contact complète avec informations professionnelles
- Recherche et filtrage avancés
- Historique des interactions
- Export des données

### Gestion des Contrats
- Création et suivi des contrats (abonnements, maintenance, prestations)
- Calcul automatique des échéances et montants
- Statuts personnalisés (brouillon, actif, expiré, annulé)
- Liaison avec les contacts clients

### Gestion des Tickets (Support)
- Ouverture et suivi des incidents
- Priorisation (basse, moyenne, haute, critique)
- Assignation aux techniciens
- Suivi du cycle de vie (ouvert, en cours, résolu, fermé)

### Workflows Métier
- Définition de processus de validation personnalisés
- Configuration par type d'entité (contact, ticket, contrat)
- Activation/désactivation dynamique

### Facturation (Module complet)
- Génération de factures avec numérotation automatique (FAC-YYYY-XXXX)
- Calcul automatique : sous-total, TVA (19%/9%/0%), total TTC
- Lignes de facture dynamiques (description, quantité, prix unitaire)
- Modes de paiement : virement, CCP, espèces, chèque
- Génération de PDF au format officiel algérien (NIF, RC, AIS, NIS)
- Téléchargement instantané des factures

### Tableau de Bord Analytics
- Indicateurs clés en temps réel (contacts, contrats, tickets actifs, CA mensuel)
- Graphiques interactifs (évolution du CA, répartition des tickets, types de contrats)
- Agrégations SQL optimisées pour PostgreSQL
- Support multilingue avec adaptation automatique des libellés

### Internationalisation
- Interface bilingue Français / Arabe
- Support complet du sens de lecture droite-à-gauche (RTL)
- Traduction de tous les libellés, messages et graphiques

## Architecture Technique

### Backend
- Java 17 + Spring Boot 3
- Spring Security + JWT pour l'authentification
- Spring Data JPA + Hibernate
- PostgreSQL 15 (avec extensions TimescaleDB pour les séries temporelles)
- OpenPDF pour la génération de documents
- Validation Bean Validation (JSR-380)
- Logs structurés avec SLF4J

### Frontend
- React 18 + TypeScript
- Vite pour le build et le développement
- Ant Design pour l'interface utilisateur
- ECharts pour les visualisations de données
- React Router v6 pour la navigation
- i18next pour la gestion des traductions
- Axios pour les requêtes HTTP

### DevOps et Déploiement
- Docker + Docker Compose pour la conteneurisation
- Configuration prête pour déploiement on-premise
- Scripts de démarrage simplifiés
- Compatible avec les infrastructures locales (Tiaret, Alger, etc.)

## Prérequis

- Java 17 ou supérieur
- Node.js 18 ou supérieur
- PostgreSQL 15
- Maven 3.8+
- Docker (optionnel, pour déploiement conteneurisé)

