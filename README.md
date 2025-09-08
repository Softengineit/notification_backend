# Service de Notifications avec Firebase

Stack: Express 4, Firebase Admin SDK, Morgan, CORS, dotenv, Joi

## Fonctionnalités
- Gestion des notifications en temps réel avec Firebase Realtime Database
- API RESTful complète pour la gestion des notifications
- Support des notifications multi-canaux (in-app, email, etc.)
- Authentification par clé API
- Filtrage et pagination des résultats

## Structure du projet
- `bin/www` - Point d'entrée du serveur
- `app.js` - Configuration de l'application Express
- `routes/` - Définition des routes API
- `models/` - Modèles de données
- `services/` - Services externes (Firebase)
- `middleware/` - Middlewares personnalisés
- `public/` - Fichiers statiques

## Prérequis
- Node.js 14 ou supérieur
- Compte Firebase avec Realtime Database activé
- Compte de service Firebase avec les permissions nécessaires

## Installation

1. Cloner le dépôt
2. Installer les dépendances :

```bash
cd back-end_notif
npm install
```

## Configuration

Créez un fichier `.env` à la racine du projet avec les variables suivantes :

```env
# Configuration du serveur
PORT=3000

# Configuration CORS
CORS_ORIGIN=http://localhost:3000

# Clé API pour l'authentification (optionnel)
API_KEY=votre_cle_api

# Configuration Firebase
FIREBASE_PROJECT_ID=votre-projet-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@votre-projet.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_DATABASE_URL=https://votre-projet.firebaseio.com
```

## Démarrage

En mode développement avec rechargement automatique :

```bash
npm run dev
```

En production :

```bash
npm start
```

## API Endpoints

### Créer une notification
```
POST /notifications
Content-Type: application/json
x-api-key: votre_cle_api

{
  "userId": "user123",
  "title": "Nouvelle notification",
  "message": "Ceci est un message de test",
  "type": "info",
  "channels": ["in-app"]
}
```

### Lister les notifications d'un utilisateur
```
GET /notifications?userId=user123&status=unread
```

### Marquer une notification comme lue
```
PATCH /notifications/:id/read
```

### Marquer toutes les notifications comme lues
```
PATCH /notifications/user/:userId/read-all
```

## Déploiement

### Sur Render.com

1. Créez un nouveau service Web sur Render
2. Connectez votre dépôt GitHub
3. Configurez les variables d'environnement dans le tableau de bord Render
4. Définissez la commande de démarrage : `npm start`
5. Déployez !

### Variables d'environnement requises pour le déploiement

- `PORT` - Port sur lequel le serveur écoute
- `FIREBASE_PROJECT_ID` - ID de votre projet Firebase
- `FIREBASE_CLIENT_EMAIL` - Email du compte de service Firebase
- `FIREBASE_PRIVATE_KEY` - Clé privée du compte de service (au format JSON multiligne)
- `FIREBASE_DATABASE_URL` - URL de votre base de données Firebase
- `CORS_ORIGIN` - Origine autorisée pour les requêtes CORS
- `API_KEY` - (Optionnel) Clé API pour sécuriser les endpoints

## Sécurité

- Toutes les routes sont protégées par une authentification par clé API si `API_KEY` est défini
- Les connexions à Firebase sont sécurisées avec les identifiants du compte de service
- Les variables sensibles sont stockées dans des variables d'environnement

## Développement

### Structure des notifications

```typescript
interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type?: string;
  status: 'pending' | 'sent' | 'read' | 'failed';
  channels: string[];
  appId?: string;
  createdAt: string;
  readAt?: string;
}
```

### Tests

Pour exécuter les tests (à implémenter) :

```bash
npm test
```

## Licence

ISC

Exemple `.env`:
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/notifications
API_KEY=dev-secret-key
CORS_ORIGIN=http://localhost:5173
FIREBASE_CREDENTIALS=/run/secrets/firebase-credentials.json
FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
```

### Authentification (API key)
- Si `API_KEY` est défini, toutes les routes sous `/notifications` requièrent l’entête `X-API-Key: <clé>`.
- Exemple PowerShell:
```
$env:API_KEY="dev-secret-key"
Invoke-RestMethod -Method GET "http://localhost:3000/notifications?limit=1" -Headers @{ "X-API-Key"=$env:API_KEY }
```

### Indexation MongoDB
Des index sont définis pour les performances:
- `({ userId: 1, createdAt: -1 })`
- `({ status: 1 })`

## API
Base URL: `http://localhost:3000`

- Créer une notif
  - POST `/notifications`
  - Body JSON (min requis: `userId`, `title`, `message`)

- Lister (toutes)
  - GET `/notifications?userId=&status=&type=&appId=&from=&to=&page=1&limit=10`

- Lister par utilisateur
  - GET `/notifications/user/:userId`
  - GET `/notifications/:userId`

- Marquer comme lue
  - PATCH `/notifications/:id/read`

- Marquer toutes comme lues (user)
  - PATCH `/notifications/user/:userId/read-all`

### Validation des requêtes
- `GET /notifications`: Joi valide `userId,status,type,appId,from,to,page,limit`.
- `POST /notifications`: Joi exige `userId`, `title`, `message` (et normalise `channels`, `status`).
- `PATCH /notifications/:id/read`: vérification d’`ObjectId` + 404 si introuvable.

### Standardisation des réponses (proposée)
Pour un contrat d’API cohérent, il est recommandé de renvoyer:
```json
{ "success": true, "data": ..., "meta": { "total": 42, "page": 1, "limit": 10 } }
```
État actuel: les routes renvoient déjà des objets JSON, mais pas encore enveloppés dans `{ success, data, meta }`.
Option: j’ajoute un middleware de réponse standard et j’adapte les routes.

### Pagination et filtres (état actuel)
`GET /notifications` retourne:
```json
{
  "data": [ { /* notification */ } ],
  "page": 1,
  "limit": 5,
  "total": 1,
  "totalPages": 1
}
```
Filtres supportés: `userId`, `status`, `type`, `appId`, `from`, `to`.

## Exemples (PowerShell)
- Créer
```
curl -Method POST http://localhost:3000/notifications `
  -Headers @{ "Content-Type"="application/json" } `
  -Body '{ "appId":"app1","userId":"user123","type":"message","title":"Salut","message":"Bienvenue","channels":["in-app"] }'
```

- Avec API key (si `API_KEY` défini):
```
curl -Method POST http://localhost:3000/notifications `
  -Headers @{ "Content-Type"="application/json"; "X-API-Key"=$env:API_KEY } `
  -Body '{ "userId":"user123","title":"Bonjour","message":"Test" }'
```

- Lister
```
curl http://localhost:3000/notifications
curl http://localhost:3000/notifications/user/user123
```

- Lister avec filtres et pagination:
```
Invoke-RestMethod "http://localhost:3000/notifications?userId=user123&status=pending&page=1&limit=5" `
  -Headers @{ "X-API-Key"=$env:API_KEY }
```

- Marquer comme lue
```
$resp = Invoke-RestMethod "http://localhost:3000/notifications?userId=user123&limit=1"
$id = $resp.data[0]._id
Invoke-RestMethod -Method PATCH "http://localhost:3000/notifications/$id/read"
```

- Lire tout (user)
```
Invoke-RestMethod -Method PATCH "http://localhost:3000/notifications/user/user123/read-all"
```

## Dépannage (PowerShell)
- Erreur `NullReferenceException` lors de `Invoke-RestMethod`:
  - Assurez-vous d’envoyer un JSON brut et `-ContentType "application/json"`.
  - Évitez la construction via pipeline si elle produit `$null`.
  - Exemple correct:
  ```
  Invoke-RestMethod -Method POST "http://localhost:3000/notifications" `
    -Headers @{ "X-API-Key"=$env:API_KEY } `
    -ContentType "application/json" `
    -Body '{ "userId":"user123", "title":"Hello", "message":"Test" }'
  ```

## Configuration de Firebase Realtime Database

### 1. Créer un projet Firebase
1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Créez un nouveau projet ou sélectionnez un projet existant
3. Activez **Realtime Database** dans le menu de gauche
4. Dans l'onglet **Règles**, mettez à jour les règles pour autoriser la lecture/écriture (à restreindre en production) :
   ```json
   {
     "rules": {
       ".read": "auth != null",
       ".write": "auth != null"
     }
   }
   ```

### 2. Générer une clé de compte de service
1. Allez dans **Project Settings > Service accounts**
2. Cliquez sur **Generate new private key**
3. Enregistrez le fichier JSON généré dans `secrets/firebase-credentials.json`

### 3. Configuration du client (exemple JavaScript)
```javascript
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, onValue } from 'firebase/database';

const firebaseConfig = {
  // Votre configuration Firebase
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  databaseURL: "YOUR_DATABASE_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// S'abonner aux notifications en temps réel
function subscribeToUserNotifications(userId, callback) {
  const notificationsRef = ref(db, `notifications/${userId}`);
  
  return onValue(notificationsRef, (snapshot) => {
    const data = snapshot.val();
    const notifications = data ? Object.entries(data).map(([id, notif]) => ({
      id,
      ...notif
    })) : [];
    
    callback(notifications);
  });
}

// Utilisation
const unsubscribe = subscribeToUserNotifications('user123', (notifications) => {
  console.log('Nouvelles notifications:', notifications);
});
```

## Développement
- Logs http: `morgan('dev')`
- Debug serveur: `DEBUG=back-end-notif:* npm start`
- Script dev: `npm run dev` (nodemon)
- Pour les logs Firebase: `DEBUG=*firebase*`

### Santé / Health check
- `GET /health` expose l’état de la connexion MongoDB (connected|connecting|disconnected|...)

## Améliorations suggérées
- Validation des payloads (Joi/Zod)
- CORS si front séparé
- Auth (API key intégrée, JWT possible)
- Index MongoDB (userId, createdAt)
- Envoi via canaux (email/push) avec file d’attente (BullMQ/Agenda)

## Fonctionnalités avancées (optionnelles)
- Temps réel (Socket.io): diffuser les nouvelles notifications vers le front instantanément.
- File d’attente (BullMQ/Agenda): envoi email/SMS/push asynchrone avec retry/backoff.
- Auth avancée: JWT / OAuth2 pour multi-utilisateurs/applications.
- Tableau de bord admin: Pug ou front séparé pour voir les notifications et statistiques.
- Logs/Monitoring: morgan + debug intégrés; Sentry/Elastic (optionnel) pour erreurs et traçage.

## Tests & Déploiement
- Tests API: Postman collection ou Jest + Supertest (recommandé pour CI).
- Vérifier pagination, filtres, lecture unitaire et lecture en masse.
- Déploiement (Heroku/AWS/Railway/...): configurer `PORT`, `MONGODB_URI`, `API_KEY`, `CORS_ORIGIN` en variables d’environnement.

## Intégration front-end (ex. React)
Exemple fetch:
```js
async function listNotifications(userId) {
  const res = await fetch(`http://localhost:3000/notifications?userId=${encodeURIComponent(userId)}&page=1&limit=10`, {
    headers: { 'X-API-Key': 'dev-secret-key' }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
```
Notes:
- Passer l’API key via l’en-tête `X-API-Key` si `API_KEY` est défini côté serveur.
- Configurer CORS via `CORS_ORIGIN` si le front tourne sur un autre domaine/port.
