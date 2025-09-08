// Charger les variables d'environnement en premier
const path = require('path');
const dotenv = require('dotenv');

// Charger le fichier .env manuellement
const envPath = path.resolve(__dirname, '.env');
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('Erreur lors du chargement du fichier .env:', result.error);
  process.exit(1);
}
console.log('Fichier .env chargé avec succès');

// Importer les dépendances
const createError = require('http-errors');
const express = require('express');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const firebaseService = require('./services/firebase');

// Initialiser Firebase
const db = firebaseService.initializeFirebase();
if (!db) {
  console.error('Erreur: Impossible d\'initialiser Firebase');
  process.exit(1);
}
console.log('Firebase initialisé avec succès');

// Importer les routes et middlewares
const notificationsRouter = require('./routes/Notification');
const apiKeyAuth = require('./middleware/auth');
const response = require('./middleware/response');
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');

const app = express();

// Configuration CORS
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key'],
  credentials: true
};

// Middleware CORS
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Configuration du moteur de vue
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

// Middleware de base
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware de standardisation des réponses JSON
app.use(response);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    firebase: db ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

app.use('/', indexRouter);
app.use('/users', usersRouter);
// Protège toutes les routes notifications par API key (si API_KEY défini)
app.use('/notifications', apiKeyAuth, notificationsRouter);
// catch 404 and forward to error handler
app.use(function(req, res, next) {
  // Standardise la 404 si possible
  if (res.fail) return res.fail(404, 'Not Found');
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // rend une erreur JSON standardisée plutôt qu'une page HTML
  const status = err.status || 500;
  if (res.fail) return res.fail(status, err.message);
  res.status(status).json({ error: err.message });
});

module.exports = app;
