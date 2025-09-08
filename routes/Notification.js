const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const Joi = require('joi');
const firebaseService = require('../services/firebase');

// Initialize Firebase
const db = firebaseService.initializeFirebase();

if (!db) {
  console.warn('Firebase n\'a pas pu être initialisé. Les fonctionnalités Firebase seront désactivées.');
}

// Schemas de validation
const listQuerySchema = Joi.object({
  userId: Joi.string(),
  status: Joi.string(),
  type: Joi.string(),
  appId: Joi.string(),
  from: Joi.date().iso(),
  to: Joi.date().iso(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
});

const createSchema = Joi.object({
  appId: Joi.string().optional(),
  userId: Joi.string().required(),
  type: Joi.string().optional(),
  title: Joi.string().required(),
  message: Joi.string().required(),
  channels: Joi.array().items(Joi.string()).default(['in-app']),
  status: Joi.string().valid('pending', 'sent', 'read', 'failed').default('pending'),
});

// GET /notifications — liste des notifications
// Query: userId (obligatoire), status, type, appId, from, to, page, limit
router.get('/', async function(req, res) {
  try {
    const { value, error } = listQuerySchema.validate(req.query);
    if (error) return res.status(400).json({ error: error.details[0].message });
    
    const { userId, status, type, appId, from, to } = value;
    
    if (!userId) {
      return res.status(400).json({ error: 'Le paramètre userId est requis' });
    }
    
    // Récupérer les notifications pour l'utilisateur
    const notifications = await Notification.findByUserId(userId);
    
    // Filtrer les résultats
    let filtered = notifications;
    
    // Appliquer les filtres
    if (status) {
      filtered = filtered.filter(n => n.status === status);
    }
    if (type) {
      filtered = filtered.filter(n => n.type === type);
    }
    if (appId) {
      filtered = filtered.filter(n => n.appId === appId);
    }
    if (from) {
      const fromDate = new Date(from);
      filtered = filtered.filter(n => new Date(n.createdAt) >= fromDate);
    }
    if (to) {
      const toDate = new Date(to);
      filtered = filtered.filter(n => new Date(n.createdAt) <= toDate);
    }
    
    // Trier par date de création (plus récent d'abord)
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Gérer la pagination
    const page = parseInt(value.page) || 1;
    const limit = parseInt(value.limit) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginated = filtered.slice(startIndex, endIndex);
    
    const response = {
      total: filtered.length,
      page,
      totalPages: Math.ceil(filtered.length / limit),
      limit,
      data: paginated
    };
    
    return res.json(response);
  } catch (err) {
    console.error('Error in GET /notifications:', err);
    return res.status(500).json({ error: 'Erreur lors de la récupération des notifications' });
  }
});

// POST /notifications — création d'une notification
router.post('/', async function(req, res) {
  try {
    const { error, value } = createSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    const notification = await Notification.create(value);
    return res.status(201).json(notification);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /notifications/user/:userId — alias pour /notifications?userId=:userId
router.get('/user/:userId', async function(req, res) {
  try {
    // Rediriger vers le point de terminaison principal avec le paramètre userId
    req.query.userId = req.params.userId;
    return router.get('/')(req, res);
  } catch (err) {
    console.error('Error in GET /notifications/user/:userId:', err);
    return res.status(500).json({ error: 'Erreur lors de la récupération des notifications' });
  }
});

// PATCH /notifications/:id/read — marquer une notification comme lue
router.patch('/:id/read', async function(req, res) {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'id est requis' });
    }

    await Notification.markAsRead(id);
    return res.json({ success: true, message: 'Notification marquée comme lue' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Marquer toutes les notifications d'un utilisateur comme lues (bulk)
router.patch('/user/:userId/read-all', async function(req, res) {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: 'userId est requis' });
    }
    
    // Récupérer toutes les notifications non lues de l'utilisateur
    const notifications = await Notification.findByUserId(userId);
    const unreadNotifications = notifications.filter(n => n.status !== 'read');
    
    // Mettre à jour chaque notification non lue
    const updatePromises = unreadNotifications.map(notification => 
      Notification.markAsRead(notification.id)
    );
    
    await Promise.all(updatePromises);
    
    return res.json({ 
      success: true, 
      updatedCount: unreadNotifications.length 
    });
  } catch (err) {
    console.error('Error in PATCH /notifications/user/:userId/read-all:', err);
    return res.status(500).json({ 
      error: 'Erreur lors du marquage des notifications comme lues' 
    });
  }
});

module.exports = router;
