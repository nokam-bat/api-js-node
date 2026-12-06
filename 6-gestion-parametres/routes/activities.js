// Importe Express pour créer le routeur
import express from 'express';
// Importe le pool de connexions MySQL
import pool from '../db/db.js';

// Crée l'instance de Router
const router = express.Router();

// Valide et convertit un paramètre id en entier positif, ou retourne null si invalide
const parseActivityId = (rawId) => {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }
  const parsed = Number.parseInt(rawId, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

// Valide les champs name, startDate et duration pour POST et PUT
const validateActivityPayload = ({ name, startDate, duration }) => {
  const errors = [];

  if (typeof name !== 'string' || name.trim() === '') {
    errors.push("Le nom de l'activité est obligatoire et ne doit pas être vide.");
  }

  if (typeof startDate !== 'string' || startDate.trim() === '') {
    errors.push('La date de début est obligatoire et ne doit pas être vide.');
  }

  const numericDuration = Number(duration);
  if (duration === undefined || duration === null || duration === '' || Number.isNaN(numericDuration)) {
    errors.push('La durée est obligatoire et doit être un nombre.');
  } else if (numericDuration >= 144) {
    errors.push("La durée de l'activité doit être inférieure à 144.");
  }

  return {
    errors,
    cleanData: {
      name: typeof name === 'string' ? name.trim() : name,
      startDate: typeof startDate === 'string' ? startDate.trim() : startDate,
      duration: numericDuration
    }
  };
};

// GET /api/activities : récupère les activités avec filtrage optionnel par 'name' et limitation par 'limit'
router.get('/', async (req, res) => {
  // Récupère les paramètres de requête depuis l'URL (?name=...&limit=...)
  const { name, limit } = req.query;

  // Construction dynamique de la requête SQL et du tableau des paramètres
  let sql = 'SELECT id, name, start_date AS startDate, duration FROM activities';
  const conditions = [];
  const params = [];

  // Cas 1 & Cas 2 : filtrage par nom si le paramètre 'name' est fourni
  if (name !== undefined) {
    const trimmedName = String(name).trim();

    // Cas 2 : vérifie qu'au moins 3 caractères sont saisis
    if (trimmedName.length < 3) {
      return res.status(400).json({
        message: 'Le paramètre "name" doit contenir au moins 3 caractères.'
      });
    }

    // Cas 1 : recherche insensible à la casse (selon la collation MySQL) contenant le motif
    conditions.push('name LIKE ?');
    params.push(`%${trimmedName}%`);
  }

  // Ajoute la clause WHERE si au moins un filtre est présent
  if (conditions.length > 0) {
    sql += ` WHERE ${conditions.join(' AND ')}`;
  }

  // Cas 3 : limitation du nombre de résultats si le paramètre 'limit' est fourni
  if (limit !== undefined) {
    // Vérifie que 'limit' est un entier positif valide
    if (!/^\d+$/.test(String(limit))) {
      return res.status(400).json({
        message: 'Le paramètre "limit" doit être un entier positif.'
      });
    }

    const parsedLimit = Number.parseInt(String(limit), 10);
    if (parsedLimit < 1) {
      return res.status(400).json({
        message: 'Le paramètre "limit" doit être supérieur ou égal à 1.'
      });
    }

    sql += ' LIMIT ?';
    params.push(parsedLimit);
  }

  try {
    // Exécute la requête préparée avec mysql2
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Erreur GET /api/activities :', err.message);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des activités.' });
  }
});

// GET /api/activities/:id : récupère une activité par son identifiant
router.get('/:id', async (req, res) => {
  const activityId = parseActivityId(req.params.id);
  if (!activityId) {
    return res.status(400).json({ message: "L'identifiant de l'activité doit être un nombre valide." });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, name, start_date AS startDate, duration FROM activities WHERE id = ?',
      [activityId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: `Activité avec l'id ${activityId} introuvable.` });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Erreur GET /api/activities/:id :', err.message);
    res.status(500).json({ message: "Erreur serveur lors de la récupération de l'activité." });
  }
});

// POST /api/activities : ajoute une nouvelle activité
router.post('/', async (req, res) => {
  // Si un id est explicitement fourni dans le corps, vérifie qu'il est numérique
  if (req.body.id !== undefined && (typeof req.body.id !== 'number' || !Number.isInteger(req.body.id))) {
    return res.status(400).json({ message: "L'identifiant de l'activité doit être un nombre." });
  }

  const { errors, cleanData } = validateActivityPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Données invalides.', errors });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO activities (name, start_date, duration) VALUES (?, ?, ?)',
      [cleanData.name, cleanData.startDate, cleanData.duration]
    );

    const [rows] = await pool.query(
      'SELECT id, name, start_date AS startDate, duration FROM activities WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Erreur POST /api/activities :', err.message);
    res.status(500).json({ message: "Erreur serveur lors de la création de l'activité." });
  }
});

// PUT /api/activities/:id : met à jour une activité existante
router.put('/:id', async (req, res) => {
  const activityId = parseActivityId(req.params.id);
  if (!activityId) {
    return res.status(400).json({ message: "L'identifiant de l'activité doit être un nombre valide." });
  }

  const { errors, cleanData } = validateActivityPayload(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Données invalides.', errors });
  }

  try {
    const [result] = await pool.query(
      'UPDATE activities SET name = ?, start_date = ?, duration = ? WHERE id = ?',
      [cleanData.name, cleanData.startDate, cleanData.duration, activityId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: `Activité avec l'id ${activityId} introuvable.` });
    }

    const [rows] = await pool.query(
      'SELECT id, name, start_date AS startDate, duration FROM activities WHERE id = ?',
      [activityId]
    );

    res.json(rows[0]);
  } catch (err) {
    console.error('Erreur PUT /api/activities/:id :', err.message);
    res.status(500).json({ message: "Erreur serveur lors de la mise à jour de l'activité." });
  }
});

// DELETE /api/activities/:id : supprime une activité
router.delete('/:id', async (req, res) => {
  const activityId = parseActivityId(req.params.id);
  if (!activityId) {
    return res.status(400).json({ message: "L'identifiant de l'activité doit être un nombre valide." });
  }

  try {
    const [result] = await pool.query(
      'DELETE FROM activities WHERE id = ?',
      [activityId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: `Activité avec l'id ${activityId} introuvable.` });
    }

    res.json({ message: `Activité ${activityId} supprimée avec succès.` });
  } catch (err) {
    console.error('Erreur DELETE /api/activities/:id :', err.message);
    res.status(500).json({ message: "Erreur serveur lors de la suppression de l'activité." });
  }
});

// Exporte le routeur
export default router;