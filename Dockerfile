# Étape de construction
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

# Copie des fichiers de dépendances
COPY package*.json ./

# Installation des dépendances (y compris devDependencies pour la construction)
RUN npm ci

# Copie du code source
COPY . .

# Construction de l'application (si nécessaire)
# RUN npm run build

# Étape d'exécution
FROM node:18-alpine

WORKDIR /usr/src/app

# Copie des dépendances installées
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/package*.json ./

# Copie du code source (ou des fichiers construits)
COPY --from=builder /usr/src/app .

# Exposition du port
EXPOSE 3000

# Vérification de santé
HEALTHCHECK --interval=30s --timeout=30s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Commande de démarrage
CMD ["node", "./bin/www"]
