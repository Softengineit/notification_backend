const { db } = require('../services/firebase');

class Notification {
  constructor(data = {}) {
    this.appId = data.appId || '';         // application cliente
    this.userId = data.userId || '';       // utilisateur ciblé
    this.type = data.type || '';           // "paiement", "message", "alerte"
    this.title = data.title || '';
    this.message = data.message || '';
    this.channels = data.channels || ['in-app']; // ["in-app", "email"]
    this.status = data.status || 'pending';     // pending, sent, read, failed
    this.createdAt = data.createdAt || new Date().toISOString();
    this.readAt = data.readAt || null;
  }

  // Enregistrer une nouvelle notification
  static async create(notificationData) {
    try {
      const notificationRef = db.ref('notifications').push();
      const notification = new Notification({
        ...notificationData,
        createdAt: new Date().toISOString(),
        status: 'pending'
      });
      
      await notificationRef.set(notification);
      return { id: notificationRef.key, ...notification };
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  // Récupérer les notifications d'un utilisateur
  static async findByUserId(userId, limit = 20) {
    try {
      const snapshot = await db.ref('notifications')
        .orderByChild('userId')
        .equalTo(userId)
        .limitToLast(limit)
        .once('value');
      
      if (!snapshot.exists()) return [];
      
      const notifications = [];
      snapshot.forEach(childSnapshot => {
        notifications.push({
          id: childSnapshot.key,
          ...childSnapshot.val()
        });
      });
      
      return notifications.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  // Marquer une notification comme lue
  static async markAsRead(notificationId) {
    try {
      const notificationRef = db.ref(`notifications/${notificationId}`);
      await notificationRef.update({
        status: 'read',
        readAt: new Date().toISOString()
      });
      return true;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }
}

module.exports = Notification;
