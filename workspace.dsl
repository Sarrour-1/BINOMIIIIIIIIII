workspace "Binomi" "Plateforme de colocation tunisienne" {

    model {

        // ═══════════════════════════════════════
        // ACTEURS
        // ═══════════════════════════════════════

        utilisateur = person "Utilisateur" {
            description "Étudiant ou travailleur. Cherche une colocation, publie des annonces, postule, gère son espace de vie partagé."
            icon "maquettes/HomePage.png"
        }

        administrateur = person "Administrateur" {
            description "Gestionnaire de la plateforme. Valide les annonces, gère les utilisateurs, consulte les statistiques."
            icon "maquettes/HomePage1.png"
        }

        // ═══════════════════════════════════════
        // SYSTÈME PRINCIPAL
        // ═══════════════════════════════════════

        binomiPlatform = softwareSystem "Plateforme Binomi" {
            description "Plateforme web tunisienne de mise en relation pour la colocation."

            // ─── NIVEAU 2 : CONTENEURS ──────────────────────────

            frontend = container "Application Web" {
                description "Interface utilisateur. Annonces, tableau de bord, espace de colocation, messagerie, tâches, calendrier, budget, assistant IA."
                technology "React 18 · Tailwind CSS · Axios — Port 3000"
                tags "Frontend"
            }

            backend = container "API Backend" {
                description "Serveur REST Spring Boot. Gère l'authentification, les annonces, les espaces, la messagerie, la vie commune et la modération."
                technology "Spring Boot 3.2.3 · Java 17 · Spring Security — Port 8080"

                // ─── NIVEAU 3 : CONTROLLERS ─────────────────────

                authController = component "Auth Controller" {
                    description "Inscription, connexion, vérification OTP par email, déconnexion."
                    technology "@RestController · /api/auth"
                    tags "Controller"
                }

                userController = component "User Controller" {
                    description "Profil utilisateur, mise à jour des informations, upload d'avatar, questionnaire IA."
                    technology "@RestController · /api/users"
                    tags "Controller"
                }

                colocPostController = component "ColocPost Controller" {
                    description "Création et gestion des annonces, candidatures, votes collectifs, validation admin."
                    technology "@RestController · /api/posts · /api/admin/posts"
                    tags "Controller"
                }

                spaceController = component "Space Controller" {
                    description "Création d'espaces de colocation, gestion des membres, codes d'invitation."
                    technology "@RestController · /api/spaces"
                    tags "Controller"
                }

                messageController = component "Message Controller" {
                    description "Messagerie groupe et privée, streaming SSE temps réel, indicateur de frappe."
                    technology "@RestController · /api/messages"
                    tags "Controller"
                }

                vieCommController = component "Vie Commune Controller" {
                    description "Tâches partagées, calendrier commun, suivi des dépenses de colocation."
                    technology "@RestController · /api/tasks · /api/calendar · /api/budget"
                    tags "Controller"
                }

                adminController = component "Admin Controller" {
                    description "Suspension de comptes, validation d'annonces, statistiques globales, modération."
                    technology "@RestController · /api/admin"
                    tags "Controller"
                }

                matchingController = component "Matching Controller" {
                    description "Questionnaire de compatibilité, suggestions de colocataires selon les préférences."
                    technology "@RestController · /api/matching"
                    tags "Controller"
                }

                notifController = component "Notification Controller" {
                    description "Récupération et marquage des notifications utilisateur."
                    technology "@RestController · /api/notifications"
                    tags "Controller"
                }

                // ─── NIVEAU 3 : SERVICES ────────────────────────

                jwtService = component "JWT Service" {
                    description "Génération, validation et extraction des tokens JWT. Gère l'expiration à 24h."
                    technology "Spring @Service · JJWT 0.11.5 · BCryptPasswordEncoder"
                    tags "Service"
                }

                emailServiceComp = component "Email Service" {
                    description "Envoi des codes OTP à 6 chiffres lors de l'inscription et des notifications."
                    technology "Spring @Service · JavaMailSender · Thymeleaf"
                    tags "Service"
                }

                colocPostService = component "ColocPost Service" {
                    description "Logique métier des annonces, upload et stockage des photos de logement."
                    technology "Spring @Service · ColocPostService · FileSystem ./uploads/"
                    tags "Service"
                }

                spaceService = component "Space Service" {
                    description "Gestion des espaces de colocation, membres, codes d'accès partagés."
                    technology "Spring @Service · ColocationSpaceService"
                    tags "Service"
                }

                messageService = component "Message Service" {
                    description "Stockage persistant des messages groupe et privés dans MongoDB."
                    technology "Spring @Service · MessageService"
                    tags "Service"
                }

                sseService = component "SSE Service" {
                    description "Diffusion temps réel des messages, notifications et événements de frappe."
                    technology "Spring @Service · SseEmitter · SseService"
                    tags "Service"
                }

                matchingService = component "Matching Service" {
                    description "Algorithme de compatibilité : budget, ville, nombre de colocataires, style de vie."
                    technology "Spring @Service · MatchingService"
                    tags "Service"
                }

                notifService = component "Notification Service" {
                    description "Création et persistance des notifications système pour les utilisateurs."
                    technology "Spring @Service · NotificationService"
                    tags "Service"
                }

                budgetService = component "Budget Service" {
                    description "Ajout, modification et calcul des dépenses partagées de colocation."
                    technology "Spring @Service · BudgetService"
                    tags "Service"
                }

                // ─── NIVEAU 3 : REPOSITORY ──────────────────────

                mongoRepository = component "MongoDB Repository" {
                    description "Abstraction des accès MongoDB. Collections : users, colocPost, spaces, messages, tasks, calendar_events, budget_expenses, notifications, votes."
                    technology "Spring Data MongoDB · MongoRepository"
                    tags "Repository"
                }

                // ─── RELATIONS CONTROLLERS → SERVICES ───────────

                authController -> jwtService "Génère et valide les tokens JWT"
                authController -> emailServiceComp "Envoie le code OTP de vérification"
                authController -> mongoRepository "Lit / Écrit les comptes utilisateurs"

                userController -> mongoRepository "Lit / Écrit les profils et avatars"

                colocPostController -> colocPostService "Délègue la logique des annonces"

                spaceController -> spaceService "Délègue la gestion des espaces"

                messageController -> messageService "Stocke les messages"
                messageController -> sseService "Diffuse les événements temps réel"

                vieCommController -> budgetService "Délègue la gestion des dépenses"
                vieCommController -> mongoRepository "Lit / Écrit tâches et calendrier"

                adminController -> mongoRepository "Lit / Écrit pour modération et stats"

                matchingController -> matchingService "Calcule la compatibilité des profils"

                notifController -> notifService "Gère les notifications"

                // ─── RELATIONS SERVICES → REPOSITORY ────────────

                colocPostService -> mongoRepository "Lit / Écrit les annonces et candidatures"
                spaceService -> mongoRepository "Lit / Écrit les espaces et membres"
                messageService -> mongoRepository "Lit / Écrit les messages"
                matchingService -> mongoRepository "Lit les préférences utilisateurs"
                notifService -> mongoRepository "Écrit les notifications"
                budgetService -> mongoRepository "Lit / Écrit les dépenses"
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

        // ═══════════════════════════════════════
        // SYSTÈME EXTERNE
        // ═══════════════════════════════════════

        gmailSmtp = softwareSystem "Service Email (Gmail SMTP)" {
            description "Envoi des codes OTP de vérification et des notifications par email."
            tags "External"
        }

        // ═══════════════════════════════════════
        // RELATIONS — NIVEAU 2
        // ═══════════════════════════════════════

        utilisateur -> frontend "Utilise via navigateur web"
        administrateur -> frontend "Administre via navigateur web"
        frontend -> backend "REST API (JSON/HTTP) + SSE Streaming"
        backend -> database "Lecture / Écriture des données"
        backend -> fileStorage "Lit / Écrit les images uploadées"

        // ═══════════════════════════════════════
        // RELATIONS COMPOSANTS → EXTERNES
        // ═══════════════════════════════════════

        emailServiceComp -> gmailSmtp "Envoie les codes OTP via SMTP TLS (port 587)"
        mongoRepository -> database "Read / Write"
        colocPostService -> fileStorage "Stocke les photos de logement"
        userController -> fileStorage "Stocke les avatars utilisateurs"
    }

    // ═══════════════════════════════════════
    // VUES
    // ═══════════════════════════════════════

    views {

        container binomiPlatform "ConteneursBinomi" {
            include *
            autoLayout lr
            title "Binomi — Diagramme de Conteneurs (Niveau 2)"
        }

        component backend "ComposantsBackend" {
            include *
            autoLayout lr
            title "Binomi — Diagramme de Composants (Niveau 3) — API Backend"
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

            element "Controller" {
                background #4A7FB5
                color #ffffff
                fontSize 12
            }

            element "Service" {
                background #5A9E6F
                color #ffffff
                fontSize 12
            }

            element "Repository" {
                background #E8A84A
                color #ffffff
                fontSize 12
                shape RoundedBox
            }
        }
    }
}
