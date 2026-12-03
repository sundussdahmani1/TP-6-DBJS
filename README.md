# UM6P Events : Vote Étudiant (TP-6)
## Fait par Dahmani Sondosse & El Badra Houmam
## https://tp-6-dbjs.web.app/
Application web **Vue.js 3** + **Firebase** (Authentication, Cloud Firestore et Firebase Hosting) permettant aux étudiants de l'UM6P de s'inscrire/se connecter avec leur adresse e-mail universitaire et de voter **Yes** ou **No** pour les événements proposés.

## Fonctionnalités réalisées

- **Authentification universitaire (`src/composables/useAuth.js`)** :
  - Inscription et connexion via **Firebase Authentication** (Email / Mot de passe).
  - Validation du domaine universitaire (`@um6p.ma` par défaut, configurable via `VITE_ALLOWED_EMAIL_DOMAINS`).
- **Affichage en temps réel (`src/composables/useEvents.js`)** :
  - Synchronisation Firestore (`onSnapshot`) sur la collection `events` (titre, description, date, image, tarif gratuit/payant, compteurs `yesVotes` et `noVotes`).
  - Recherche par mot-clé et filtrage (Tous / Gratuits / Payants).
- **Système de vote unique (`castVote`)** :
  - Un étudiant ne peut voter qu'une seule fois par événement (`yes` ou `no`).
  - Transaction atomique (`runTransaction`) créant un document dans `votes/{eventId}_{userId}` et incrémentant `yesVotes` ou `noVotes` sur l'événement.
  - Sécurité renforcée côté serveur dans `firestore.rules`.
- **Interface responsive & accessible** :
  - Compatible ordinateur, tablette et smartphone, avec barres de progression en temps réel et notifications visuelles.
- **Déploiement Firebase Hosting** :
  - Fichiers `firebase.json`, `.firebaserc`, `firestore.rules` et `firestore.indexes.json` prêts pour le déploiement.

## Structure des collections Firestore

### Collection `events`
```json
{
  "img": "https://...",
  "title": "Concert de fin d'année",
  "description": "Un concert pour célébrer la fin de l'année universitaire.",
  "date": "2026-07-01T18:00:00Z",
  "isFree": false,
  "Price": 100,
  "yesVotes": 0,
  "noVotes": 0,
  "createdAt": "2026-06-20T12:00:00Z",
  "updatedAt": "2026-06-25T15:30:00Z"
}
```

### Collection `votes`
```json
{
  "eventId": "event123",
  "userId": "user456",
  "vote": "yes",
  "createdAt": "2026-06-25T15:30:00Z"
}
```

## Installation et exécution locale

1. Installer les dépendances :
   ```bash
   npm install
   ```
2. Copier `.env.example` vers `.env` et renseigner vos identifiants Firebase :
   ```bash
   cp .env.example .env
   ```
3. Dans la **Firebase Console** :
   - Activez **Authentication → Sign-in method → Email/Password**.
   - Créez une base **Cloud Firestore**.
4. Lancer le serveur de développement :
   ```bash
   npm run dev
   ```

## Déploiement sur Firebase

1. Installer ou utiliser Firebase CLI :
   ```bash
   npm install -g firebase-tools
   firebase login
   ```
2. Mettre à jour l'identifiant du projet dans `.firebaserc` (`"default": "votre-project-id"`).
3. Compiler et déployer l'application ainsi que les règles Firestore :
   ```bash
   npm run build
   firebase deploy
   ```
