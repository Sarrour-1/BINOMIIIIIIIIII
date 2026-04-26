# Binomi — Diagramme de Conteneurs (Niveau 2)

Coller le bloc ci-dessous sur **https://mermaid.live** pour visualiser le diagramme.

```mermaid
C4Container
    title Binomi — Diagramme de Conteneurs (Niveau 2)

    Person(utilisateur, "Utilisateur", "Étudiant ou travailleur. Cherche une colocation, publie des annonces, postule, gère son espace de vie partagé.")
    Person(administrateur, "Administrateur", "Gestionnaire de la plateforme. Valide les annonces, gère les utilisateurs, consulte les statistiques.")

    System_Boundary(binomi, "Plateforme Binomi") {
        Container(frontend, "Application Web", "React 18 · Tailwind CSS · Port 3000", "Interface utilisateur. Annonces, tableau de bord, espace de colocation, messagerie, tâches, calendrier, budget, assistant IA.")
        Container(backend, "API Backend", "Spring Boot 3.2.3 · Java 17 · Port 8080", "Authentification JWT, annonces, candidatures, votes collectifs, espaces de colocation, notifications, matching IA.")
        ContainerDb(database, "Base de Données", "MongoDB · Port 27017", "Stocke : users, colocPost, colocation_spaces, messages, tasks, calendar_events, budget_expenses, notifications, votes.")
    }

    System_Ext(emailService, "Service Email (Gmail SMTP)", "Envoi des codes OTP de vérification et des notifications par email.")

    Rel(utilisateur, frontend, "Utilise via navigateur web")
    Rel(administrateur, frontend, "Administre via navigateur web")
    Rel(frontend, backend, "REST API (JSON / HTTP)")
    Rel(backend, database, "Lecture / Écriture des données")
    Rel(backend, emailService, "Envoie codes OTP et notifications")
```
