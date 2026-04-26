workspace "Binomi" "Plateforme de colocation tunisienne" {

    model {

        // ── ACTEURS ──────────────────────────────────────────────
        utilisateur = person "Utilisateur" {
            description "Étudiant ou travailleur cherchant une colocation."
            tags "Actor"
        }

        administrateur = person "Administrateur" {
            description "Gestionnaire qui modère et surveille la plateforme."
            tags "Actor"
        }

        // ── SYSTÈME PRINCIPAL ────────────────────────────────────
        binomiPlatform = softwareSystem "Plateforme Binomi" {
            description "Plateforme web tunisienne de mise en relation pour la colocation. Annonces, candidatures, vote collectif et espaces partagés"
        }

        // ── SYSTÈME EXTERNE ──────────────────────────────────────
        gmailSmtp = softwareSystem "Service Email (Gmail SMTP)" {
            description "Envoi des codes OTP et des notifications par email."
            tags "External"
        }

        // ── RELATIONS PRINCIPALES ────────────────────────────────
        utilisateur -> binomiPlatform "Recherche annonces, postule et gère son espace de colocation"
        administrateur -> binomiPlatform "Valide les annonces et gère les utilisateurs"

        binomiPlatform -> gmailSmtp "Envoie les codes OTP et notifications email" {
            tags "ExternalLink"
        }

    

    }

    views {

        systemContext binomiPlatform "ContexteSysteme" {
            include *
            autoLayout lr
            title "Binomi — Diagramme de Contexte Système (Niveau 1)"
        }

        styles {

            element "Person" {
                shape Person
                background #1B3A6B
                color #ffffff
                fontSize 14
            }

            element "Software System" {
                background #C8E6F0
                color #1B3A6B
                fontSize 14
            }

            element "External" {
                background #F4C0C0
                color #333333
                fontSize 14
            }

            relationship "Relationship" {
                dashed false
                color #555555
                fontSize 12
                thickness 2
            }

            relationship "ExternalLink" {
                dashed true
                color #777777
                fontSize 11
                thickness 1
            }
        }
    }

}