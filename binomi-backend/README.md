# BINOMI — Plateforme de Colocation Tunisienne

## Structure du projet

```
binomi/
├── binomi-frontend/          ← React App
│   └── src/
│       ├── App.jsx           ← Router principal
│       ├── index.js
│       ├── index.css         ← Styles globaux + animations
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── services/
│       │   └── api.js        ← Axios + tous les appels API
│       ├── components/
│       │   ├── common/
│       │   │   └── UI.jsx    ← Logo, Field, Btn, Card, ColocCard...
│       │   └── layout/
│       │       ├── Sidebar.jsx
│       │       └── AppLayout.jsx
│       └── pages/
│           ├── auth/
│           │   ├── Login.jsx
│           │   ├── SignUp.jsx       ← 3 étapes (Identité, Coordonnées, Sécurité)
│           │   └── VerifyEmail.jsx  ← Code 6 chiffres
│           ├── user/
│           │   ├── HomePage.jsx     ← Listings + filtres + matching IA
│           │   └── ChatbotProfile.jsx ← 10 questions de profil
│           └── admin/
│               └── AdminDashboard.jsx ← Stats + Users + Posts
│
└── binomi-backend/            ← Spring Boot
    ├── pom.xml
    └── src/main/java/com/binomi/colocation/
        ├── config/
        │   └── CorsConfig.java
        ├── controller/
        │   ├── AuthController.java
        │   ├── ColocPostController.java
        │   ├── UserController.java
        │   └── AdminController.java
        ├── dto/
        │   ├── LoginRequest.java
        │   ├── RegisterRequest.java
        │   └── AuthResponse.java
        ├── exception/
        │   ├── UserAlreadyExistsException.java
        │   └── GlobalExceptionHandler.java
        ├── model/
        │   ├── User.java
        │   ├── ColocPost.java
        │   └── Role.java
        ├── repository/
        │   ├── UserRepository.java
        │   └── ColocPostRepository.java
        ├── security/
        │   ├── JwtService.java
        │   ├── JwtFilter.java
        │   └── SecurityConfig.java
        └── service/
            ├── ColocationBackendApplication.java
            └── DataLoader.java
```

---

## Démarrage rapide

### Backend (Spring Boot)

**Prérequis :** Java 17, Maven, MongoDB en cours d'exécution

```bash
cd binomi-backend
mvn spring-boot:run
```

Le serveur démarre sur **http://localhost:8080**

**Compte admin par défaut :**
- Email : `admin@binomi.tn`
- Mot de passe : `Admin@2024`

---

### Frontend (React)

**Prérequis :** Node.js 18+

```bash
cd binomi-frontend
npm install
npm start
```

L'application démarre sur **http://localhost:3000**

---

## API Endpoints

### Auth (`/api/auth`)
| Méthode | URL | Description |
|---------|-----|-------------|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion → retourne JWT |
| POST | `/api/auth/verify-email` | Vérifier le code email |
| POST | `/api/auth/resend-code` | Renvoyer le code |

### Annonces (`/api/coloc-posts`)
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/coloc-posts` | Toutes les annonces (filtres: ville, search) |
| GET | `/api/coloc-posts/{id}` | Détail d'une annonce |
| POST | `/api/coloc-posts` | Créer une annonce |
| PUT | `/api/coloc-posts/{id}` | Modifier une annonce |
| DELETE | `/api/coloc-posts/{id}` | Supprimer une annonce |
| POST | `/api/coloc-posts/{id}/apply` | Postuler |
| GET | `/api/coloc-posts/matches` | Annonces matchées (IA) |

### Utilisateurs (`/api/users`)
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/users/me` | Profil courant |
| PUT | `/api/users/me/profile` | Modifier profil |
| PUT | `/api/users/me/preferences` | Sauvegarder préférences chatbot |

### Admin (`/api/admin`)
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/admin/stats` | Statistiques globales |
| GET | `/api/admin/users` | Tous les utilisateurs |
| PUT | `/api/admin/users/{id}/toggle` | Activer/désactiver |
| DELETE | `/api/admin/users/{id}` | Supprimer utilisateur |
| GET | `/api/admin/coloc-posts` | Toutes les annonces (admin) |
| PUT | `/api/admin/coloc-posts/{id}/toggle` | Masquer/afficher |
| DELETE | `/api/admin/coloc-posts/{id}` | Supprimer annonce |

---

## Flux utilisateur

```
1. /signup   → Formulaire 3 étapes (CIN, ville, mot de passe)
2. /verify   → Code 6 chiffres reçu par email
3. /chatbot  → 10 questions pour compléter le profil (matching IA)
4. /home     → Annonces filtrées + recommandées par IA
```

---

## Configuration email (SMTP)

Décommenter dans `application.properties` et configurer votre SMTP Gmail ou Mailtrap.
