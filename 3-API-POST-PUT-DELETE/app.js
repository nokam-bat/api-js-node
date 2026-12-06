// Importe le module Express en syntaxe ES Modules
import express from 'express';
// Importe le routeur dédié aux activités depuis le dossier routes
import activitiesRouter from './routes/activities.js';

// Initialise l'application Express
const app = express();
// Définit le port d'écoute du serveur
const port = 3000;

// Active le parsing automatique du JSON entrant dans req.body
app.use(express.json());

// Route d'accueil de base
app.get('/', (req, res) => {
  res.send('API Activités CPNV 2026 opérationnelle');
});

// Redirige /api (et /api/) vers la racine /
app.get('/api', (req, res) => {
  res.redirect('/');
});

// Monte le routeur des activités sur le préfixe /api/activities
app.use('/api/activities', activitiesRouter);

// Démarre le serveur sur le port configuré
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});