workspace "Binomi" "Plateforme de colocation tunisienne — Niveau 2" {

    model {

        // Acteurs
        utilisateur = person "Utilisateur" {
            description "Étudiant ou travailleur. Cherche une colocation, publie des annonces, postule, gère son espace de vie partagé."
            icon "maquettes/HomePage.png"
        }

        administrateur = person "Administrateur" {
            description "Gestionnaire de la plateforme. Valide les annonces, gère les utilisateurs, consulte les statistiques."
            icon "maquettes/HomePage1.png"
        }

        // Système principal avec ses conteneurs
        binomiPlatform = softwareSystem "Plateforme Binomi" {
            description "Plateforme web tunisienne de colocation."

            frontend = container "Application Web" {
                description "Interface utilisateur. Gère la navigation, l'authentification, les annonces de logements, le tableau de bord, les espaces de colocation, la messagerie, les tâches, le calendrier, le budget et l'assistant IA (chatbot profil)."
                technology "React 18 · Tailwind CSS · Axios — Port 3000"
                tags "Frontend"
            }

            backend = container "API Backend" {
                description "Serveur REST. Gère l'authentification JWT, les annonces (ColocPost), les candidatures, les votes collectifs, les espaces de colocation, la messagerie, les tâches, le calendrier, le budget, les notifications et le matching IA."
                technology "Spring Boot 3.2.3 · Java 17 · Spring Security — Port 8080"
                tags "Backend"
            }

            database = container "Base de Données" {
                description "Stocke : users, colocPost, colocation_spaces, messages, tasks, calendar_events, budget_expenses, notifications, votes."
                technology "MongoDB — Port 27017"
                tags "Database"
            }
        }

        // Système externe
        emailService = softwareSystem "Service Email (Gmail SMTP)" {
            description "Envoi des codes OTP de vérification à l'inscription et des notifications par email."
            tags "External"
        }

        // Relations — Acteurs vers conteneurs
        utilisateur -> frontend "Utilise via navigateur web"
        administrateur -> frontend "Administre la plateforme via navigateur web"

        // Relations — Internes entre conteneurs
        frontend -> backend "Appels REST API (JSON / HTTP)"
        backend -> database "Lecture / Écriture des données"

        // Relations — Externe
        backend -> emailService "Envoie codes OTP et notifications"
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

            element "External" {
                background #F4A8A8
                color #333333
                fontSize 14
            }
        }
    }

}
