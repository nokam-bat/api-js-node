// Importe le module Express en syntaxe ES Modules
import express from 'express';
// Importe le routeur dédié aux activités
import activitiesRouter from './routes/activities.js';

// Initialise l'application Express
const app = express();
// Définit le port d'écoute du serveur
const port = 3000;

// Active le parsing du JSON dans req.body
app.use(express.json());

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

// Gestion des URL non définies (doit être placée après toutes les routes)
app.use((req, res) => {
  res.status(404).json({
    message: `La route ${req.method} ${req.originalUrl} n'existe pas.`
  });
});

// Démarre le serveur
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});