// Importe le module Express pour créer un routeur modulaire
import express from 'express';
// Importe les données simulées des activités depuis le dossier db
import { activities } from '../db/mock-activities.js';

// Crée une instance de Router Express
const router = express.Router();

// Route GET / (montée sur /api/activities) pour retourner toutes les activités
router.get('/', (req, res) => {
  // Retourne la liste complète des activités au format JSON
  res.json(activities);
});

// Route GET /:id (montée sur /api/activities/:id) pour récupérer une activité par son identifiant
router.get('/:id', (req, res) => {
  // Convertit le paramètre d'URL id en nombre entier en base 10
  const activityId = parseInt(req.params.id, 10);
  // Cherche l'activité dont l'identifiant correspond à activityId
  const activity = activities.find((item) => item.id === activityId);

  // Si aucune activité n'est trouvée, renvoie une erreur 404 au format JSON
  if (!activity) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Retourne l'activité trouvée au format JSON (statut 200 par défaut)
  res.json(activity);
});

// Exporte le routeur en ES Modules pour l'importer dans app.js
export default router;