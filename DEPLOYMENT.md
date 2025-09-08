# Guide de Déploiement avec CI/CD

Ce document explique comment configurer le pipeline CI/CD pour déployer automatiquement votre service de notifications sur Render.com à chaque push sur la branche principale.

## Prérequis

1. Un compte GitHub avec votre code poussé
2. Un compte Render.com
3. Un projet Firebase avec Realtime Database activé

## Configuration des secrets

### 1. Configurer les secrets dans GitHub

1. Allez dans les paramètres de votre dépôt GitHub
2. Naviguez vers "Secrets and variables" > "Actions"
3. Ajoutez les secrets suivants :
   - `RENDER_TOKEN` : Votre token d'API Render (à générer dans Render Dashboard > Account Settings > API Keys)
   - `RENDER_SERVICE_ID` : L'ID de votre service Render (visible dans l'URL du dashboard Render)
   - `FIREBASE_PROJECT_ID` : Votre ID de projet Firebase
   - `FIREBASE_CLIENT_EMAIL` : L'email du compte de service Firebase
   - `FIREBASE_PRIVATE_KEY` : Votre clé privée Firebase (sur une seule ligne avec `\n` pour les retours à la ligne)
   - `FIREBASE_DATABASE_URL` : L'URL de votre base de données Firebase
   - `API_KEY` : Votre clé API pour sécuriser les endpoints (optionnel)

### 2. Configuration du service sur Render

1. Créez un nouveau service Web sur Render
2. Sélectionnez "Build and deploy from a Git repository"
3. Connectez votre compte GitHub et sélectionnez le dépôt
4. Configurez le service avec les paramètres suivants :
   - **Name** : notification-service
   - **Region** : Choisissez la région la plus proche de vos utilisateurs
   - **Branch** : main
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`

## Fonctionnement du pipeline

Le pipeline est configuré pour s'exécuter à chaque push sur la branche principale :

1. **Build** : Installation des dépendances et compilation du code
2. **Test** : Exécution des tests automatisés
3. **Lint** : Vérification de la qualité du code
4. **Déploiement** : Déploiement automatique sur Render si tout est valide

## Déploiement manuel

Si vous avez besoin de déclencher un déploiement manuellement :

1. Allez dans l'onglet "Actions" de votre dépôt GitHub
2. Sélectionnez le workflow "Deploy to Render"
3. Cliquez sur "Run workflow"

## Surveillance et logs

- **Logs en temps réel** : Disponibles dans l'onglet "Logs" de votre service Render
- **Métriques** : Surveillez les performances dans l'onglet "Metrics"
- **Alertes** : Configurez des alertes pour être notifié en cas de problème

## Gestion des environnements

### Environnement de développement
- Branche : `develop`
- URL : `https://notification-service-dev.onrender.com`
- Base de données : Instance de développement Firebase

### Environnement de production
- Branche : `main`
- URL : `https://notification-service.onrender.com`
- Base de données : Instance de production Firebase

## Rollback

Si un déploiement échoue ou cause des problèmes :

1. Allez dans le dashboard Render
2. Sélectionnez votre service
3. Allez dans l'onglet "Deploys"
4. Trouvez la version précédente et cliquez sur "Redeploy"

## Sécurité

- Tous les secrets sont stockés de manière sécurisée dans GitHub Secrets
- L'accès à l'API est protégé par une clé API
- Les connexions à Firebase utilisent l'authentification par clé de service
- Assurez-vous que seuls les utilisateurs autorisés ont accès au dépôt GitHub et au compte Render
