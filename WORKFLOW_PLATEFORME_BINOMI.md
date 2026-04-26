# Binomi — Workflow Complet de la Plateforme

> Document de présentation à l'encadrant — Avril 2026  
> Auteur : Sarra Brahmi

---

## 1. Présentation générale

**Binomi** est une application web full-stack dédiée à la mise en relation de colocataires en Tunisie. L'architecture repose sur un backend **Spring Boot 3 (Java 17)** exposant une **API RESTful** sécurisée par **JSON Web Token (JWT)**, couplé à une base de données **MongoDB** (NoSQL orienté documents). Le frontend est développé en **React / Next.js** et communique exclusivement via HTTP avec le backend. Pour la messagerie instantanée, la plateforme exploite les **Server-Sent Events (SSE)**, un mécanisme de flux unidirectionnel serveur → client permettant la livraison de messages en temps réel sans recours à WebSocket.

| Composant | Technologie | Détail |
|---|---|---|
| Backend | Spring Boot 3 | Java 17 — port 8080 |
| Base de données | MongoDB | Base `BINOMI` — `mongodb://localhost:27017` |
| Authentification | JWT + BCrypt | Expiration 24 h — algorithme HMAC-SHA256 |
| Email | SMTP Gmail | `binomiadmin@gmail.com` — vérification de compte |
| Communication temps réel | SSE | Server-Sent Events — flux `text/event-stream` |
| Upload fichiers | Multipart/form-data | Avatars & images d'annonces — limite 10 Mo |
| Frontend | React / Next.js | SPA communiquant via API REST |

---

## 2. Collections MongoDB — Structure complète et exemples de documents

La base `BINOMI` contient **8 collections**. Chaque document MongoDB est discriminé par le champ `_class` (Spring Data MongoDB), qui contient le nom qualifié complet de la classe Java correspondante.

| Collection | Classe Java | Rôle |
|---|---|---|
| `users` | `User` | Comptes utilisateurs (étudiants, travailleurs, admins) |
| `colocPost` | `ColocPost` | Annonces de colocation publiées par les propriétaires |
| `colocation_spaces` | `ColocationSpace` | Espaces de vie partagés actifs entre colocataires |
| `messages` | `Message` | Messages de groupe et messages privés dans un espace |
| `budget_expenses` | `BudgetExpense` | Dépenses partagées et suivi financier |
| `calendar_events` | `CalendarEvent` | Événements du calendrier commun de la maison |
| `notifications` | `Notification` | Notifications pour candidatures et invitations |
| `tasks` | `Task` | Tâches ménagères assignées aux membres |

---

### 2.1 Collection `users`

La collection `users` est le point central de l'authentification. La classe `User` implémente `UserDetails` de Spring Security, ce qui permet son intégration directe dans la chaîne de filtres JWT. Le champ `roles` (tableau de chaînes) porte les autorités Spring Security (`ROLE_USER`, `ROLE_ADMIN`). Le mot de passe est systématiquement haché via **BCrypt** avant persistance. Le champ `profileComplete` est recalculé côté backend à chaque mise à jour des préférences, sur une échelle de 0 à 100.

```json
{
  "_id": "69d2703ec3085817b6f932ab",
  "email": "ahmed.ben.ali@gmail.com",
  "password": "$2a$10$X9Kv3mLp2QwZrT8uYhN1eO7sF4jA6bCdEgHiJkMnOpQrStUvWxYz",
  "firstName": "Ahmed",
  "lastName": "Ben Ali",
  "phone": "+216 22 345 678",
  "cin": "12345678",
  "genre": "Homme",
  "role": "STUDENT",
  "ville": "Tunis",
  "active": true,
  "emailVerified": true,
  "profileComplete": 85,
  "avatarUrl": "http://localhost:8080/uploads/avatar_69d2703e.jpg",
  "roles": ["ROLE_USER"],
  "verificationCode": null,
  "verificationCodeExpiry": null,
  "preferences": {
    "budget": "400-600 DT",
    "ville": "Tunis",
    "colocs": "2-3",
    "horaire": "Matinal",
    "ambiance": "Calme",
    "proprete": "Très propre",
    "cuisine": "Souvent",
    "fumeur": "Non",
    "animaux": "Non",
    "bio": "Étudiant en informatique, cherche coloc calme pour finir ma thèse."
  },
  "createdAt": "2026-04-01T10:30:00.000+00:00",
  "_class": "com.binomi.colocation.model.User"
}
```

---

### 2.2 Collection `colocPost`

La collection `colocPost` stocke les annonces de colocation. Elle illustre l'utilisation de l'annotation `@Field` de Spring Data MongoDB pour mapper des noms de champs Java vers des noms de champs MongoDB différents (ex. : `titre` → `"Nom"`, `loyer` → `"Price"`). Le cycle de vie d'une annonce suit la machine d'états : `PENDING` → `APPROVED` / `REJECTED`. Le tableau embarqué `candidaturesDetails` dénormalise les informations du candidat directement dans le document de l'annonce, évitant ainsi des jointures applicatives coûteuses.

```json
{
  "_id": "69e1234567890abcdef12345",
  "Nom": "Appartement lumineux Lac 2",
  "Description": "Bel appartement de 3 chambres bien meublé, quartier calme, proche transport en commun.",
  "Region": "Tunis",
  "Departement": "Ariana",
  "Emplacement": "Lac 2, Résidence Les Pins",
  "Price": 450.0,
  "Superficie": 120.0,
  "Chambres": 3,
  "Type": "Étudiant",
  "Disponible": "oui",
  "Capacite": 3,
  "Colocataires": 1,
  "imageURL": "http://localhost:8080/uploads/post_69e12345.jpg",
  "status": "APPROVED",
  "typeChambre": "Chambre privée",
  "budget": 500,
  "nombreColoc": 2,
  "proprietaireId": "69d2703ec3085817b6f932ab",
  "proprietaire": {
    "id": "69d2703ec3085817b6f932ab",
    "firstName": "Ahmed",
    "lastName": "Ben Ali",
    "email": "ahmed.ben.ali@gmail.com",
    "phone": "+216 22 345 678"
  },
  "proprietairePrenom": "Ahmed",
  "proprietaireNom": "Ben Ali",
  "visible": true,
  "accessCode": "COL-2024",
  "rejectionReason": null,
  "validated": true,
  "candidatureIds": [
    "69d2703ec3085817b6f93300",
    "69d2703ec3085817b6f93301"
  ],
  "candidaturesDetails": [
    {
      "userId": "69d2703ec3085817b6f93300",
      "firstName": "Sarra",
      "lastName": "Brahmi",
      "email": "sarra.brahmi@gmail.com",
      "phone": "+216 55 111 222",
      "ville": "Tunis",
      "university": "ESPRIT",
      "role": "STUDENT",
      "status": "ACCEPTED",
      "budget": "400-600 DT",
      "villeRecherchee": "Tunis",
      "colocs": "2-3",
      "horaire": "Matinal",
      "ambiance": "Calme",
      "proprete": "Très propre",
      "cuisine": "Souvent",
      "fumeur": "Non",
      "animaux": "Non",
      "bio": "Étudiante sérieuse en dernière année, cherche coloc studieuse.",
      "appliedAt": "2026-04-10T14:00:00.000+00:00"
    },
    {
      "userId": "69d2703ec3085817b6f93301",
      "firstName": "Mohamed",
      "lastName": "Trabelsi",
      "email": "med.trabelsi@gmail.com",
      "phone": "+216 98 765 432",
      "ville": "Sfax",
      "university": "FST",
      "role": "STUDENT",
      "status": "PENDING",
      "budget": "300-500 DT",
      "villeRecherchee": "Tunis",
      "colocs": "2-4",
      "horaire": "Flexible",
      "ambiance": "Conviviale",
      "proprete": "Propre",
      "cuisine": "Parfois",
      "fumeur": "Non",
      "animaux": "Oui",
      "bio": "Étudiant en génie civil, calme et discret.",
      "appliedAt": "2026-04-11T09:30:00.000+00:00"
    }
  ],
  "createdAt": "2026-04-05T09:00:00.000+00:00",
  "updatedAt": "2026-04-12T11:30:00.000+00:00",
  "_class": "com.binomi.colocation.model.ColocPost"
}
```

---

### 2.3 Collection `colocation_spaces`

Un `ColocationSpace` est créé automatiquement par le backend lors de l'acceptation d'un candidat. Il représente l'espace de vie partagé actif, identifié par un code alphanumérique unique à 6 caractères généré aléatoirement. Le champ `memberNames` est une `Map<String, String>` (clé = `userId`, valeur = nom complet) permettant des résolutions de noms sans requêtes supplémentaires. Le champ `houseId` utilisé dans les autres collections correspond toujours à l'`_id` de ce document.

```json
{
  "_id": "69d2703ec3085817b6f932cb",
  "postId": "69e1234567890abcdef12345",
  "postTitre": "Appartement lumineux Lac 2",
  "code": "X7K9PQ",
  "memberIds": [
    "69d2703ec3085817b6f932ab",
    "69d2703ec3085817b6f93300"
  ],
  "memberNames": {
    "69d2703ec3085817b6f932ab": "Ahmed Ben Ali",
    "69d2703ec3085817b6f93300": "Sarra Brahmi"
  },
  "loyer": 450.0,
  "createdAt": "2026-04-13T08:00:00.000+00:00",
  "_class": "com.binomi.colocation.model.ColocationSpace"
}
```

---

### 2.4 Collection `messages`

La collection `messages` gère à la fois les messages de groupe et les messages privés au sein d'un même `ColocationSpace`. La distinction se fait via le champ `recipientId` : s'il est `null`, le message est destiné à tous les membres du groupe ; s'il contient un `userId`, il s'agit d'un message privé. Les messages sont diffusés en temps réel via SSE (Server-Sent Events) — le backend maintient un registre d'`SseEmitter` actifs par `spaceId` et pousse les événements dès la persistance du message.

**Message de groupe** (`recipientId: null`) :
```json
{
  "_id": "69e5678901234abcdef56789",
  "spaceId": "69d2703ec3085817b6f932cb",
  "senderId": "69d2703ec3085817b6f932ab",
  "senderName": "Ahmed Ben Ali",
  "content": "Bonjour tout le monde ! Réunion ce soir à 21h ?",
  "sentAt": "2026-04-22T18:45:00.000+00:00",
  "recipientId": null,
  "recipientName": null,
  "_class": "com.binomi.colocation.model.Message"
}
```

**Message privé** (`recipientId` renseigné) :
```json
{
  "_id": "69e5678901234abcdef56790",
  "spaceId": "69d2703ec3085817b6f932cb",
  "senderId": "69d2703ec3085817b6f93300",
  "senderName": "Sarra Brahmi",
  "content": "Ahmed, peux-tu payer la facture cette fois ? Je t'avancerai ma part.",
  "sentAt": "2026-04-22T19:00:00.000+00:00",
  "recipientId": "69d2703ec3085817b6f932ab",
  "recipientName": "Ahmed Ben Ali",
  "_class": "com.binomi.colocation.model.Message"
}
```

---

### 2.5 Collection `budget_expenses`

La collection `budget_expenses` permet un suivi des dépenses partagées au sein d'un espace de colocation. Le champ `splitAmong` est un tableau d'`userId` désignant les membres qui participent à la dépense. Le calcul des soldes (qui doit combien à qui) est réalisé côté backend par le `BudgetService` à partir de l'agrégation de tous les documents liés au même `spaceId`.

```json
{
  "_id": "69e9000011112222aaaa3333",
  "spaceId": "69d2703ec3085817b6f932cb",
  "label": "Facture électricité - Avril 2026",
  "amount": 85.5,
  "category": "Électricité",
  "paidById": "69d2703ec3085817b6f932ab",
  "paidByName": "Ahmed Ben Ali",
  "splitAmong": [
    "69d2703ec3085817b6f932ab",
    "69d2703ec3085817b6f93300"
  ],
  "date": "2026-04-20",
  "createdAt": "2026-04-20T10:15:00.000+00:00",
  "_class": "com.binomi.colocation.model.BudgetExpense"
}
```

---

### 2.6 Collection `calendar_events`

La collection `calendar_events` stocke les événements du calendrier partagé de la maison. Le champ `houseId` référence l'`_id` du `ColocationSpace`. Le champ `memberId` agit comme un filtre de visibilité : la valeur `"all"` indique un événement visible par tous les membres, tandis qu'un `userId` spécifique le restreint à un seul membre. Le champ `color` (code hexadécimal) est utilisé par le frontend pour l'affichage visuel des événements dans le calendrier.

```json
{
  "_id": "69e9239380e1ac4341c91f5a",
  "title": "Réunion de maison",
  "date": "2026-04-22",
  "time": "21:00",
  "color": "#22D3EE",
  "memberId": "all",
  "memberName": "Toute la maison",
  "houseId": "69d2703ec3085817b6f932cb",
  "createdById": "69d2703ec3085817b6f932ab",
  "createdByName": "Ahmed Ben Ali",
  "createdAt": "2026-04-22T19:37:55.764+00:00",
  "_class": "com.binomi.colocation.model.CalendarEvent"
}
```

---

### 2.7 Collection `notifications`

La collection `notifications` gère les notifications utilisateurs. Deux types sont définis par le discriminant `type` : `CANDIDATURE` (notification envoyée au propriétaire lors d'une nouvelle candidature) et `SPACE_CREATED` (notification envoyée au candidat accepté avec le code de son espace). Le champ `read` (booléen) permet le suivi de l'état de lecture. Les notifications non lues sont comptabilisées via un endpoint dédié (`GET /api/notifications/count`).

**Type `CANDIDATURE`** — reçue par le propriétaire :
```json
{
  "_id": "69e7777788889999ccccdddd",
  "userId": "69d2703ec3085817b6f932ab",
  "candidat": "Sarra Brahmi",
  "postId": "69e1234567890abcdef12345",
  "postTitre": "Appartement lumineux Lac 2",
  "ville": "Tunis",
  "type": "CANDIDATURE",
  "spaceId": null,
  "spaceCode": null,
  "message": "Sarra Brahmi a postulé à votre annonce « Appartement lumineux Lac 2 ».",
  "read": false,
  "appliedAt": "2026-04-10T14:00:00.000+00:00",
  "createdAt": "2026-04-10T14:00:05.000+00:00",
  "_class": "com.binomi.colocation.model.Notification"
}
```

**Type `SPACE_CREATED`** — reçue par le candidat accepté :
```json
{
  "_id": "69e7777788889999cccceee0",
  "userId": "69d2703ec3085817b6f93300",
  "candidat": null,
  "postId": "69e1234567890abcdef12345",
  "postTitre": "Appartement lumineux Lac 2",
  "ville": "Tunis",
  "type": "SPACE_CREATED",
  "spaceId": "69d2703ec3085817b6f932cb",
  "spaceCode": "X7K9PQ",
  "message": "Votre candidature a été acceptée ! Rejoignez votre espace avec le code X7K9PQ.",
  "read": false,
  "appliedAt": "2026-04-13T08:00:00.000+00:00",
  "createdAt": "2026-04-13T08:00:10.000+00:00",
  "_class": "com.binomi.colocation.model.Notification"
}
```

---

### 2.8 Collection `tasks`

La collection `tasks` gère les tâches ménagères assignées aux membres d'un espace de colocation. Le champ `houseId` référence l'`_id` du `ColocationSpace`. Le champ `done` (booléen) bascule via un endpoint `PATCH /{id}/toggle` — le backend effectue une lecture-modification-écriture atomique. Le champ `assignedToColor` est un code hexadécimal utilisé par le frontend pour colorer l'avatar du membre assigné dans la vue des tâches.

```json
{
  "_id": "69eaaaabbbbcccc11112222",
  "title": "Faire la vaisselle",
  "done": false,
  "dueDate": "2026-04-25",
  "assignedToId": "69d2703ec3085817b6f93300",
  "assignedToName": "Sarra Brahmi",
  "assignedToColor": "#F59E0B",
  "houseId": "69d2703ec3085817b6f932cb",
  "createdById": "69d2703ec3085817b6f932ab",
  "createdAt": "2026-04-23T09:00:00.000+00:00",
  "_class": "com.binomi.colocation.model.Task"
}
```

---

## 3. Workflow applicatif — Description technique

### Phase 1 — Inscription et vérification d'identité (e-mail)

L'inscription d'un nouvel utilisateur est initiée par une requête `POST /api/auth/register` transportant un payload `RegisterRequest` (prénom, nom, e-mail, mot de passe, rôle, ville, genre, CIN, téléphone). Côté backend, le `AuthController` délègue au `UserService` qui vérifie l'unicité de l'adresse e-mail et du CIN, hache le mot de passe via **BCryptPasswordEncoder**, génère un code de vérification numérique à 6 chiffres et persiste le document `User` avec `emailVerified = false` et `active = false`. Le code est transmis par e-mail via le service `EmailService` (SMTP Gmail). L'utilisateur soumet ensuite ce code via `POST /api/auth/verify-email` : le backend valide le code, met à jour `emailVerified = true`, et rend le compte actif. La connexion s'effectue via `POST /api/auth/login` : le backend authentifie les credentials, génère un **JWT signé HMAC-SHA256** (expiration 24 h) et retourne un objet `AuthResponse` contenant le token et le `UserDto` complet. Toutes les requêtes authentifiées doivent ensuite porter le header `Authorization: Bearer <token>`, intercepté par le filtre `JwtFilter` de la chaîne Spring Security.

---

### Phase 2 — Complétion du profil utilisateur

Une fois connecté, l'utilisateur complète son profil en deux étapes distinctes. La mise à jour des informations personnelles (nom, prénom, téléphone, CIN, genre, ville) s'effectue via `PUT /api/users/me/profile`. La saisie des **préférences de colocation** — données essentielles pour l'algorithme de matching — est réalisée via `PUT /api/users/me/preferences` avec un objet `Preferences` (budget, ville recherchée, nombre de colocataires souhaité, ambiance, propreté, habitudes culinaires, fumeur, animaux, biographie). À chaque mise à jour des préférences, le backend recalcule dynamiquement le champ `profileComplete` (score de 0 à 100) en fonction du nombre de champs renseignés. L'upload de photo de profil est géré en `multipart/form-data` via `POST /api/users/me/avatar` ; le fichier est stocké dans le répertoire `uploads/` du serveur et l'URL publique est persistée dans `avatarUrl`.

---

### Phase 3 — Publication et modération d'une annonce

Un propriétaire soumet une annonce via `POST /api/posts` en `multipart/form-data` (formulaire + image). Le backend crée un document `ColocPost` avec `status = "PENDING"` et `visible = false` : l'annonce est en attente de modération et invisible pour les utilisateurs publics. Un administrateur accède au tableau de bord via `GET /api/admin/posts/pending` pour consulter la liste des annonces à modérer. Après examen, il approuve l'annonce via `PUT /api/admin/posts/{id}/approve` (passage à `status = "APPROVED"` et `visible = true`) ou la rejette via `PUT /api/admin/posts/{id}/reject` en fournissant optionnellement un motif stocké dans `rejectionReason`. Une fois approuvée, l'annonce devient accessible publiquement via `GET /api/posts`.

---

### Phase 4 — Recherche, matching et dépôt de candidature

Les colocataires potentiels accèdent à la liste des annonces approuvées via `GET /api/posts` (filtres disponibles : `?ville=` et `?search=`). La plateforme propose également un mécanisme de **matching intelligent** accessible via `GET /api/colocposts/matches` : le `MatchingService` compare les préférences de l'utilisateur connecté (budget, ville, nombre de colocataires, habitudes) avec les attributs de chaque annonce approuvée et retourne une liste triée par score de compatibilité. Lorsqu'un utilisateur souhaite postuler, il envoie `POST /api/posts/{id}/apply` : le backend ajoute son `userId` dans `candidatureIds` et instancie un objet `CandidatureDetail` (dénormalisé depuis son profil) inséré dans `candidaturesDetails`. Simultanément, un document `Notification` de type `CANDIDATURE` est créé et persisté pour le propriétaire de l'annonce.

---

### Phase 5 — Gestion des candidatures et création de l'espace de colocation

Le propriétaire consulte les candidatures reçues via `GET /api/posts/{id}/candidatures` et met à jour le statut d'un candidat via `PUT /api/posts/{id}/candidatures/{userId}/status` avec le body `{ "status": "ACCEPTED", "code": "..." }`. Lors d'une acceptation, le `ColocationSpaceService` crée automatiquement un document `ColocationSpace` : un code alphanumérique à 6 caractères est généré aléatoirement (unicité vérifiée en base), les `memberIds` sont initialisés avec les IDs du propriétaire et du candidat accepté, et la `Map memberNames` est peuplée. Une `Notification` de type `SPACE_CREATED` est envoyée au candidat accepté, contenant le `spaceId` et le `spaceCode`. Le candidat peut ensuite rejoindre l'espace via `POST /api/spaces/join` avec le payload `{ "code": "X7K9PQ" }` : le backend localise le document par son code unique et ajoute l'utilisateur dans `memberIds` et `memberNames`.

---

### Phase 6 — Fonctionnalités collaboratives de l'espace de colocation

Une fois intégré dans un `ColocationSpace`, le colocataire accède à quatre modules de gestion partagée :

**Messagerie en temps réel (SSE)** : l'utilisateur ouvre un flux SSE persistant via `GET /api/messages/space/{spaceId}/stream`, qui retourne un `SseEmitter` Spring. Le `SseService` maintient un registre en mémoire des émetteurs actifs par `spaceId`. À chaque envoi de message (`POST /api/messages/space/{spaceId}`), le `MessageService` persiste le document `Message` en base, puis itère sur tous les émetteurs actifs du groupe pour pousser l'événement SSE. Les messages privés (`recipientId` non null) sont filtrés à la récupération via une requête `@Query` MongoDB ciblant les deux interlocuteurs.

**Gestion budgétaire** : les dépenses sont enregistrées via `POST /api/budget` avec le champ `splitAmong` définissant les membres participants. Le `BudgetService` calcule les statistiques et les soldes via `GET /api/budget/stats` : agrégation des montants par membre payeur, calcul des parts dues, et détermination des dettes inter-membres.

**Calendrier partagé** : les événements sont créés via `POST /api/calendar` et récupérés via `GET /api/calendar?houseId={spaceId}`, triés par date ASC. Le champ `memberId = "all"` rend l'événement visible à l'ensemble des membres ; un `userId` spécifique le restreint à un seul membre (événement personnel).

**Gestion des tâches** : les tâches sont créées via `POST /api/tasks` et assignées à un membre via `assignedToId`. Le basculement d'état (`done`) s'effectue via `PATCH /api/tasks/{id}/toggle`.

---

### Phase 7 — Administration de la plateforme

L'accès aux endpoints d'administration est conditionné par le rôle `ROLE_ADMIN`, vérifié par la chaîne de sécurité Spring Security via `@PreAuthorize("hasRole('ADMIN')")`. L'`AdminController` expose un tableau de bord complet via `GET /api/admin/dashboard` retournant des statistiques agrégées : nombre total d'utilisateurs, répartition étudiants/travailleurs, annonces par statut, répartition géographique par ville, et activité récente. La modération des annonces, la gestion des comptes utilisateurs (activation/désactivation, suppression) et la consultation de statistiques avancées sont également disponibles.

---

## 4. Endpoints REST — Tableau de référence

| Module | Méthode | Endpoint | Auth | Admin |
|---|:---:|---|:---:|:---:|
| Auth | POST | `/api/auth/register` | Non | Non |
| Auth | POST | `/api/auth/verify-email` | Non | Non |
| Auth | POST | `/api/auth/resend-code` | Non | Non |
| Auth | POST | `/api/auth/login` | Non | Non |
| Users | GET | `/api/users/me` | Oui | Non |
| Users | PUT | `/api/users/me/profile` | Oui | Non |
| Users | PUT | `/api/users/me/preferences` | Oui | Non |
| Users | POST | `/api/users/me/avatar` | Oui | Non |
| Posts | GET | `/api/posts` | Non | Non |
| Posts | GET | `/api/posts/{id}` | Non | Non |
| Posts | POST | `/api/posts` | Oui | Non |
| Posts | GET | `/api/posts/my` | Oui | Non |
| Posts | POST | `/api/posts/{id}/apply` | Oui | Non |
| Posts | GET | `/api/posts/{id}/candidatures` | Oui | Non |
| Posts | PUT | `/api/posts/{id}/candidatures/{uid}/status` | Oui | Non |
| Spaces | GET | `/api/spaces/mine` | Oui | Non |
| Spaces | POST | `/api/spaces/join` | Oui | Non |
| Spaces | DELETE | `/api/spaces/{id}/leave` | Oui | Non |
| Messages | GET | `/api/messages/space/{id}/stream` | Oui | Non |
| Messages | GET | `/api/messages/space/{id}` | Oui | Non |
| Messages | POST | `/api/messages/space/{id}` | Oui | Non |
| Messages | GET | `/api/messages/space/{id}/private/{uid}` | Oui | Non |
| Messages | POST | `/api/messages/space/{id}/private/{uid}` | Oui | Non |
| Budget | GET | `/api/budget?spaceId=` | Oui | Non |
| Budget | POST | `/api/budget` | Oui | Non |
| Budget | GET | `/api/budget/stats?spaceId=` | Oui | Non |
| Budget | DELETE | `/api/budget/{id}?spaceId=` | Oui | Non |
| Calendar | GET | `/api/calendar?houseId=` | Non | Non |
| Calendar | POST | `/api/calendar` | Oui | Non |
| Calendar | PUT | `/api/calendar/{id}` | Oui | Non |
| Calendar | DELETE | `/api/calendar/{id}` | Non | Non |
| Tasks | GET | `/api/tasks?houseId=` | Non | Non |
| Tasks | POST | `/api/tasks` | Oui | Non |
| Tasks | PATCH | `/api/tasks/{id}/toggle` | Non | Non |
| Tasks | PUT | `/api/tasks/{id}` | Non | Non |
| Tasks | DELETE | `/api/tasks/{id}` | Non | Non |
| Notifications | GET | `/api/notifications` | Oui | Non |
| Notifications | GET | `/api/notifications/count` | Oui | Non |
| Notifications | PUT | `/api/notifications/{id}/read` | Oui | Non |
| Notifications | PUT | `/api/notifications/read-all` | Oui | Non |
| Matching | GET | `/api/colocposts/matches` | Oui | Non |
| Admin | GET | `/api/admin/dashboard` | Oui | Oui |
| Admin | GET | `/api/admin/users` | Oui | Oui |
| Admin | PUT | `/api/admin/users/{id}/toggle` | Oui | Oui |
| Admin | DELETE | `/api/admin/users/{id}` | Oui | Oui |
| Admin Posts | GET | `/api/admin/posts/pending` | Oui | Oui |
| Admin Posts | PUT | `/api/admin/posts/{id}/approve` | Oui | Oui |
| Admin Posts | PUT | `/api/admin/posts/{id}/reject` | Oui | Oui |

---

## 5. Sécurité

| Mécanisme | Implémentation | Détail |
|---|---|---|
| **JWT** | `JwtService` + `JwtFilter` | Token signé HMAC-SHA256, expiration 24 h, transmis dans le header `Authorization: Bearer` |
| **BCrypt** | `BCryptPasswordEncoder` | Facteur de coût 10 — hashage irréversible des mots de passe |
| **Vérification e-mail** | `EmailService` (SMTP) | Code à 6 chiffres envoyé à l'inscription, compte désactivé jusqu'à validation |
| **RBAC** | Spring Security `@PreAuthorize` | `ROLE_USER` (accès standard) et `ROLE_ADMIN` (modération, dashboard) |
| **CORS** | `CorsConfig` | Origines autorisées : `localhost:3000` — méthodes et headers contrôlés |
| **Upload** | `WebConfig` | Fichiers limités à 10 Mo, servis depuis `uploads/` via endpoint statique |

---

## 6. Relations entre collections

```
users (1) ─────────────────────────────────────────── (N) colocPost
  │  [proprietaireId, candidatureIds[]]                         │
  │                                             [postId] ───────┘
  │
  └──── (N) colocation_spaces [memberIds[]] ──────── (1) colocPost
                   │
                   │  [spaceId / houseId]
                   │
                   ├──── messages         (spaceId)
                   ├──── budget_expenses  (spaceId)
                   ├──── calendar_events  (houseId)
                   └──── tasks            (houseId)

users (1) ──── (N) notifications    [userId]
users (1) ──── (N) messages         [senderId, recipientId]
users (1) ──── (N) budget_expenses  [paidById, splitAmong[]]
users (1) ──── (N) tasks            [assignedToId, createdById]
users (1) ──── (N) calendar_events  [createdById]
```

> **Note :** `houseId` dans `calendar_events` et `tasks` est un alias applicatif qui contient toujours l'`_id` du `ColocationSpace`. Cette convention de nommage a été choisie pour améliorer la lisibilité côté frontend.

---

*Document généré à partir du code source du projet Binomi — Avril 2026*
