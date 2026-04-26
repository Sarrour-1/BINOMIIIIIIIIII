workspace "Binomi" "Plateforme de colocation tunisienne — Niveau 2" {

    model {

        utilisateur = person "Utilisateur" {
            description "Étudiant ou travailleur. Cherche une colocation, publie des annonces, postule, gère son espace de vie partagé."
        }

        administrateur = person "Administrateur" {
            description "Gestionnaire de la plateforme. Valide les annonces, gère les utilisateurs, consulte les statistiques."
        }

        binomiPlatform = softwareSystem "Plateforme Binomi" {
            description "Plateforme web tunisienne de mise en relation pour la colocation."

            frontend = container "Application Web" {
                description "Interface utilisateur. Annonces, tableau de bord, espace de colocation, messagerie, tâches, calendrier, budget, assistant IA."
                technology "React 18 · Tailwind CSS · Axios — Port 3000"
                tags "Frontend"
            }

            backend = container "API Backend" {
                description "Serveur REST. Gère l'authentification, les annonces, les espaces, la messagerie, la vie commune et la modération."
                technology "Spring Boot 3.2.3 · Java 17 · Spring Security — Port 8080"
                tags "Backend"
            }

            database = container "Base de Données" {
                description "Stocke : users, colocPost, colocation_spaces, messages, tasks, calendar_events, budget_expenses, notifications, votes."
                technology "MongoDB — Port 27017"
                tags "Database"
            }

            fileStorage = container "Stockage Fichiers" {
                description "Avatars utilisateurs et photos des annonces de colocation."
                technology "Filesystem local · ./uploads/"
                tags "Storage"
            }
        }

        gmailSmtp = softwareSystem "Service Email (Gmail SMTP)" {
            description "Envoi des codes OTP de vérification et des notifications par email."
            tags "External"
        }

        utilisateur -> frontend "Utilise via navigateur web"
        administrateur -> frontend "Administre via navigateur web"
        frontend -> backend "REST API (JSON/HTTP) + SSE Streaming"
        backend -> database "Lecture / Écriture des données"
        backend -> fileStorage "Lit / Écrit les images uploadées"
        backend -> gmailSmtp "Envoie les codes OTP et notifications"
    }

    views {

        container binomiPlatform "ConteneursBinomi" {
            include *
            autoLayout lr
            title "Binomi — Diagramme de Conteneurs (Niveau 2)"
        }

        styles {

            element "Person" {
                shape Person
                background #1B3A6B
                color #ffffff
                fontSize 14
            }

            element "Software System" {
                background #2E6DA4
                color #ffffff
                fontSize 14
            }

            element "Container" {
                background #4A90D9
                color #ffffff
                fontSize 13
            }

            element "Frontend" {
                background #5B9BD5
                color #ffffff
                shape WebBrowser
            }

            element "Backend" {
                background #2E75B6
                color #ffffff
                shape Hexagon
            }

            element "Database" {
                background #1F5C99
                color #ffffff
                shape Cylinder
            }

            element "Storage" {
                background #1F5C99
                color #ffffff
                shape Folder
            }

            element "External" {
                background #F4A8A8
                color #333333
                fontSize 14
            }
        }
    }
}
