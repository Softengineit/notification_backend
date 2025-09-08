#!/bin/bash
set -e

# Create secrets directory if it doesn't exist
mkdir -p secrets

# Check if firebase-credentials.json already exists
if [ -f "secrets/firebase-credentials.json" ]; then
  read -p "Firebase credentials file already exists. Overwrite? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup aborted."
    exit 1
  fi
fi

echo "Setting up Firebase for your project..."
echo ""
echo "1. Go to the Firebase Console: https://console.firebase.google.com/"
echo "2. Select your project or create a new one"
echo "3. Click on the gear icon (⚙️) next to 'Project Overview' and select 'Project settings'"
echo "4. Go to the 'Service accounts' tab"
echo "5. Click on 'Generate new private key' button"
echo "6. Save the JSON file when prompted"
echo ""

# Prompt for the path to the downloaded JSON file
while true; do
  read -p "Enter the path to your downloaded Firebase credentials JSON file: " CREDENTIALS_PATH
  
  if [ ! -f "$CREDENTIALS_PATH" ]; then
    echo "File not found: $CREDENTIALS_PATH"
    continue
  fi
  
  # Copy the credentials file to the secrets directory
  cp "$CREDENTIALS_PATH" "secrets/firebase-credentials.json"
  
  # Set appropriate permissions
  chmod 600 "secrets/firebase-credentials.json"
  
  echo "✅ Firebase credentials saved to secrets/firebase-credentials.json"
  break
done

# Get the project ID from the credentials file
PROJECT_ID=$(grep -o '"project_id": "[^"]*' "secrets/firebase-credentials.json" | cut -d'"' -f4)

echo ""
echo "🎉 Firebase setup complete!"
echo ""
echo "Next steps:"
echo "1. Update your .env file with the following values:"
echo "   FIREBASE_CREDENTIALS=/run/secrets/firebase-credentials.json"
echo "   FIREBASE_DATABASE_URL=https://${PROJECT_ID}.firebaseio.com"
echo ""
echo "2. Start your application with:"
echo "   docker-compose -f docker-compose.prod.yml up --build"
echo ""
echo "3. For development, you can copy the credentials to your .env file:"
echo "   echo 'FIREBASE_CREDENTIALS=./secrets/firebase-credentials.json' >> .env"
echo "   echo 'FIREBASE_DATABASE_URL=https://${PROJECT_ID}.firebaseio.com' >> .env"
echo ""
echo "Your Firebase Realtime Database is now ready to use!"
