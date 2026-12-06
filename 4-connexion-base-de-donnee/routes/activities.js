// Importe Express pour créer le routeur
import express from 'express';
// Importe le pool de connexions MySQL
import pool from '../db/db.js';

// Crée l'instance de Router
const router = express.Router();

// GET /api/activities : affiche l'ensemble des activités proposées au CPNV
router.get('/', async (req, res) => {
  // Exécute la requête SELECT sur la table activities
  const [rows] = await pool.query(
    'SELECT id, name, start_date AS startDate, duration FROM activities'
  );
  // Renvoie la liste des activités au format JSON
  res.json(rows);
});

// GET /api/activities/:id : affiche une activité donnée par son identifiant
router.get('/:id', async (req, res) => {
  // Récupère l'identifiant depuis l'URL
  const activityId = parseInt(req.params.id, 10);
  // Recherche l'activité correspondante avec un paramètre préparé
  const [rows] = await pool.query(
    'SELECT id, name, start_date AS startDate, duration FROM activities WHERE id = ?',
    [activityId]
  );

  // Si aucune ligne n'est retournée, renvoie 404
  if (rows.length === 0) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Renvoie l'activité trouvée
  res.json(rows[0]);
});

// POST /api/activities : ajoute une nouvelle activité (id géré par AUTO_INCREMENT)
router.post('/', async (req, res) => {
  // Extrait les données envoyées dans le corps de la requête
  const { name, startDate, duration } = req.body;

  // Insère la nouvelle activité dans MySQL
  const [result] = await pool.query(
    'INSERT INTO activities (name, start_date, duration) VALUES (?, ?, ?)',
    [name, startDate, Number(duration)]
  );

  // Récupère l'activité nouvellement créée via result.insertId
  const [rows] = await pool.query(
    'SELECT id, name, start_date AS startDate, duration FROM activities WHERE id = ?',
    [result.insertId]
  );

  // Renvoie le statut 201 avec l'activité créée
  res.status(201).json(rows[0]);
});

// PUT /api/activities/:id : met à jour une activité existante
router.put('/:id', async (req, res) => {
  // Récupère l'identifiant de l'activité à modifier
  const activityId = parseInt(req.params.id, 10);
  // Extrait les nouveaux champs
  const { name, startDate, duration } = req.body;

  // Met à jour l'enregistrement dans MySQL
  const [result] = await pool.query(
    'UPDATE activities SET name = ?, start_date = ?, duration = ? WHERE id = ?',
    [name, startDate, Number(duration), activityId]
  );

  // Si aucune ligne n'a été modifiée, l'id n'existe pas
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Relit et renvoie l'activité mise à jour
  const [rows] = await pool.query(
    'SELECT id, name, start_date AS startDate, duration FROM activities WHERE id = ?',
    [activityId]
  );

  res.json(rows[0]);
});

// DELETE /api/activities/:id : supprime une activité donnée
router.delete('/:id', async (req, res) => {
  // Récupère l'identifiant de l'activité à supprimer
  const activityId = parseInt(req.params.id, 10);

  // Supprime la ligne dans MySQL
  const [result] = await pool.query(
    'DELETE FROM activities WHERE id = ?',
    [activityId]
  );

  // Si aucune ligne n'a été supprimée, renvoie 404
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: `Activité avec l'id ${req.params.id} introuvable.` });
  }

  // Confirme la suppression
  res.json({ message: `Activité ${activityId} supprimée avec succès.` });
});

// Exporte le routeur
export default router;