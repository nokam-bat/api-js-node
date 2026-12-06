// Importe le module Express pour créer un routeur modulaire
import express from 'express';
// Importe les données simulées des activités depuis le dossier db
import { activities } from '../db/mock-activities.js';

// Crée une instance de Router Express
const router = express.Router();

// Fonction utilitaire pour calculer le prochain identifiant disponible
const getNextId = (items) => {
  // Retourne 1 si la liste est vide, sinon le plus grand id existant + 1
  if (items.length === 0) return 1;
  const maxId = Math.max(...items.map((item) => item.id));
  return maxId + 1;
};

// Route GET / (montée sur /api/activities) pour retourner toutes les activités
router.get('/', (req, res) => {
  // Retourne la liste complète des activités au format JSON
  res.json(activities);
});

// Route GET /:id (montée sur /api/activities/:id) pour récupérer une activité par son identifiant
router.get('/:id', (req, res) => {
  // Convertit le paramètre d'URL id en entier base 10
  const activityId = parseInt(req.params.id, 10);
  // Cherche l'activité correspondante
  const activity = activities.find((item) => item.id === activityId);

  // Renvoie 404 si l'activité n'existe pas
  if (!activity) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Retourne l'activité trouvée
  res.json(activity);
});

// Route POST / (montée sur /api/activities) pour ajouter une nouvelle activité
router.post('/', (req, res) => {
  // Extrait les propriétés attendues depuis le corps de la requête JSON
  const { name, startDate, duration } = req.body;

  // Vérifie la présence des champs obligatoires
  if (!name || !startDate || duration === undefined) {
    return res.status(400).json({
      message: 'Les champs name, startDate et duration sont requis.'
    });
  }

  // Construit le nouvel objet activité avec un id calculé dynamiquement
  const newActivity = {
    id: getNextId(activities),
    name,
    startDate,
    duration: Number(duration)
  };

  // Ajoute la nouvelle activité au tableau en mémoire
  activities.push(newActivity);

  // Retourne le statut 201 (Created) avec l'objet créé
  res.status(201).json(newActivity);
});

// Route PUT /:id (montée sur /api/activities/:id) pour mettre à jour une activité existante
router.put('/:id', (req, res) => {
  // Convertit l'identifiant d'URL en entier
  const activityId = parseInt(req.params.id, 10);
  // Cherche l'activité cible
  const activity = activities.find((item) => item.id === activityId);

  // Renvoie 404 si aucune activité ne correspond
  if (!activity) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Met à jour les champs fournis tout en gardant les valeurs existantes par défaut
  const { name, startDate, duration } = req.body;
  if (name !== undefined) activity.name = name;
  if (startDate !== undefined) activity.startDate = startDate;
  if (duration !== undefined) activity.duration = Number(duration);

  // Retourne l'activité mise à jour
  res.json(activity);
});

// Route DELETE /:id (montée sur /api/activities/:id) pour supprimer une activité
router.delete('/:id', (req, res) => {
  // Convertit l'identifiant d'URL en entier
  const activityId = parseInt(req.params.id, 10);
  // Trouve l'index de l'activité dans le tableau
  const index = activities.findIndex((item) => item.id === activityId);

  // Renvoie 404 si l'index est -1 (non trouvé)
  if (index === -1) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Supprime l'élément du tableau et récupère l'élément retiré
  const [deletedActivity] = activities.splice(index, 1);

  // Retourne la confirmation avec l'activité supprimée
  res.json({
    message: 'Activité supprimée avec succès.',
    deleted: deletedActivity
  });
});

// Exporte le routeur en ES Modules
export default router;