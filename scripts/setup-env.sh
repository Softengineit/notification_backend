#!/bin/bash
# Script pour configurer les variables d'environnement pour le déploiement

# Vérifier si le fichier .env existe déjà
if [ -f ".env" ]; then
    echo "Le fichier .env existe déjà. Voulez-vous le sauvegarder avant de continuer? (o/n)"
    read -r response
    if [[ "$response" =~ ^[oO]$ ]]; then
        cp .env ".env.bak.$(date +%Y%m%d_%H%M%S)"
        echo "Ancien fichier .env sauvegardé"
    fi
fi

# Demander les valeurs à l'utilisateur
read -p "Port de l'application (défaut: 3000): " PORT
PORT=${PORT:-3000}

read -p "Origine CORS (ex: https://votresite.com): " CORS_ORIGIN

# Configuration Firebase
echo "\n=== Configuration Firebase ==="
read -p "ID du projet Firebase: " FIREBASE_PROJECT_ID
read -p "Email du compte de service Firebase: " FIREBASE_CLIENT_EMAIL

# Gestion de la clé privée
echo "\nCollez votre clé privée Firebase (appuyez sur Entrée puis Ctrl+D quand vous avez fini):"
FIREBASE_PRIVATE_KEY=$(cat)

read -p "URL de la base de données Firebase: " FIREBASE_DATABASE_URL

# Configuration optionnelle
read -p "Clé API (optionnel, laissez vide pour désactiver l'authentification): " API_KEY

# Écrire dans le fichier .env
cat > .env <<EOL
# Configuration du serveur
PORT=$PORT

# Configuration CORS
CORS_ORIGIN=$CORS_ORIGIN

# Configuration Firebase
FIREBASE_PROJECT_ID=$FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL=$FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY="$FIREBASE_PRIVATE_KEY"
FIREBASE_DATABASE_URL=$FIREBASE_DATABASE_URL

# Clé API (optionnel)
${API_KEY:+
# API_KEY=$API_KEY
}
EOL

echo "\nFichier .env créé avec succès!"

# Si on est dans un environnement CI, on peut aussi configurer les secrets
if [ "$CI" = "true" ]; then
    echo "Configuration des secrets pour le CI..."
    # Ici, vous pourriez ajouter des commandes pour configurer les secrets dans votre CI
    # Par exemple, pour GitHub Actions:
    # echo "FIREBASE_PROJECT_ID=$FIREBASE_PROJECT_ID" >> $GITHUB_ENV
    # etc.
fi
