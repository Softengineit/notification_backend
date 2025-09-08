const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Variable pour stocker l'instance de la base de données Firebase
let firebaseDb = null;

// Initialize Firebase Admin
const initializeFirebase = () => {
  // Si déjà initialisé, retourner l'instance existante
  if (firebaseDb) {
    return firebaseDb;
  }

  try {
    console.log('Vérification des variables d\'environnement...');
    
    // Vérifier si les variables d'environnement requises sont définies
    const requiredEnvVars = [
      'FIREBASE_PROJECT_ID',
      'FIREBASE_CLIENT_EMAIL',
      'FIREBASE_PRIVATE_KEY',
      'FIREBASE_DATABASE_URL'
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      console.warn(`Variables d'environnement manquantes : ${missingVars.join(', ')}. Firebase ne sera pas initialisé.`);
      return null;
    }

    // Créer la configuration du compte de service à partir des variables d'environnement
    const serviceAccount = {
      type: 'service_account',
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID || '',
      private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      client_id: process.env.FIREBASE_CLIENT_ID || '',
      auth_uri: 'https://accounts.google.com/o/oauth2/auth',
      token_uri: 'https://oauth2.googleapis.com/token',
      auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
      client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL || ''
    };

    // Initialiser l'application avec le compte de service
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DATABASE_URL
    });

    console.log('Firebase Admin SDK initialized successfully');
    firebaseDb = admin.database();
    return firebaseDb;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    return null;
  }
};

// Get database reference for a user's notifications
const getUserNotificationsRef = (userId) => {
  return admin.database().ref(`notifications/${userId}`);
};

// Add a new notification to Firebase RTDB
const addNotification = async (userId, notification) => {
  try {
    const notificationsRef = getUserNotificationsRef(userId);
    const newNotificationRef = notificationsRef.push();
    await newNotificationRef.set({
      ...notification,
      _id: newNotificationRef.key, // Store the Firebase key as _id for reference
      createdAt: admin.database.ServerValue.TIMESTAMP,
      updatedAt: admin.database.ServerValue.TIMESTAMP
    });
    return newNotificationRef.key;
  } catch (error) {
    console.error('Error adding notification to Firebase:', error);
    throw error;
  }
};

// Update a notification in Firebase RTDB
const updateNotification = async (userId, notificationId, updateData) => {
  try {
    const notificationRef = getUserNotificationsRef(userId).child(notificationId);
    await notificationRef.update({
      ...updateData,
      updatedAt: admin.database.ServerValue.TIMESTAMP
    });
    return true;
  } catch (error) {
    console.error('Error updating notification in Firebase:', error);
    throw error;
  }
};

// Mark all notifications as read for a user
const markAllNotificationsAsRead = async (userId) => {
  try {
    const notificationsRef = getUserNotificationsRef(userId);
    const snapshot = await notificationsRef.once('value');
    const updates = {};
    
    snapshot.forEach((childSnapshot) => {
      if (!childSnapshot.val().readAt) {
        updates[`${childSnapshot.key}/status`] = 'read';
        updates[`${childSnapshot.key}/readAt`] = admin.database.ServerValue.TIMESTAMP;
        updates[`${childSnapshot.key}/updatedAt`] = admin.database.ServerValue.TIMESTAMP;
      }
    });
    
    await notificationsRef.update(updates);
    return true;
  } catch (error) {
    console.error('Error marking all notifications as read in Firebase:', error);
    throw error;
  }
};

module.exports = {
  initializeFirebase,
  addNotification,
  updateNotification,
  markAllNotificationsAsRead,
  getUserNotificationsRef
};
