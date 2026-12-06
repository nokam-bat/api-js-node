// Importe le module Express en syntaxe ES Modules
import express from 'express';
// Importe swagger-jsdoc pour générer la spécification OpenAPI depuis les commentaires
import swaggerJsdoc from 'swagger-jsdoc';
// Importe swagger-ui-express pour afficher l'interface interactive Swagger
import swaggerUi from 'swagger-ui-express';
// Importe le routeur dédié aux activités
import activitiesRouter from './routes/activities.js';
// Importe le routeur dédié aux utilisateurs
import usersRouter from './routes/users.js';

// Initialise l'application Express
const app = express();
// Définit le port d'écoute du serveur
const port = process.env.PORT || 3000;

// Active le parsing du JSON dans req.body
app.use(express.json());

// Configuration OpenAPI / Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Activités CPNV 2026',
      version: '1.0.0',
      description: 'API REST de gestion des activités du CPNV (GET, POST, PUT, DELETE)'
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Serveur local de développement'
      }
    ]
  },
  // Chemin vers les fichiers contenant les annotations OpenAPI
  apis: ['./routes/*.js']
};

// Génère la spécification OpenAPI
const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Expose l'interface Swagger UI sur /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Route d'accueil
app.get('/', (req, res) => {
  res.send('API Activités CPNV 2026 opérationnelle');
});

// Redirige /api vers /
app.get('/api', (req, res) => {
  res.redirect('/');
});

// Monte le routeur des activités
app.use('/api/activities', activitiesRouter);

// Monte le routeur des utilisateurs sur /api/users
app.use('/api/users', usersRouter);
// Monte le routeur des activités sur /api/activities
app.use('/api/activities', activitiesRouter);

// Gestion des URL non définies (après toutes les routes)
app.use((req, res) => {
  res.status(404).json({
    message: `La route ${req.method} ${req.originalUrl} n'existe pas.`
  });
});

// Démarre le serveur
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log(`Documentation Swagger disponible sur http://localhost:${port}/api-docs`);
});