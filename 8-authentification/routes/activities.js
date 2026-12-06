// Importe Express pour créer le routeur
import express from 'express';
// Importe le pool de connexions MySQL
import pool from '../db/db.js';

// Importe le middleware d'authentification par token
import authenticateToken from '../Authorization/auth.js';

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

/**
 * @openapi
 * components:
 *   schemas:
 *     Activity:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Atelier Git & GitHub pour projets collaboratifs
 *         startDate:
 *           type: string
 *           format: date
 *           example: "2026-02-18"
 *         duration:
 *           type: number
 *           example: 120
 *     ActivityInput:
 *       type: object
 *       required:
 *         - name
 *         - startDate
 *         - duration
 *       properties:
 *         name:
 *           type: string
 *           example: Atelier Docker et conteneurs
 *         startDate:
 *           type: string
 *           format: date
 *           example: "2026-05-15"
 *         duration:
 *           type: number
 *           maximum: 143.99
 *           description: Durée strictement inférieure à 144
 *           example: 120
 */
/**
 * @openapi
 * /api/activities:
 *   get:
 *     summary: Récupère la liste des activités
 *     description: Retourne les activités du CPNV avec filtrage optionnel par nom (minimum 3 caractères) et limite de résultats.
 *     tags:
 *       - Activities
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *           minLength: 3
 *         description: Filtre les activités dont le nom contient cette chaîne (au moins 3 caractères)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Nombre maximum d'activités retournées
 *     responses:
 *       200:
 *         description: Liste des activités retournée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Paramètre de requête invalide (nom trop court ou limite invalide)
 *       500:
 *         description: Erreur serveur lors de la récupération des activités
 */
// GET /api/activities : récupère les activités avec filtrage optionnel par 'name' et limitation par 'limit'
router.get('/', authenticateToken, async (req, res) => {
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

/**
 * @openapi
 * /api/activities/{id}:
 *   get:
 *     summary: Récupère une activité par son identifiant
 *     tags:
 *       - Activities
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Identifiant numérique de l'activité
 *     responses:
 *       200:
 *         description: Activité trouvée
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Activité introuvable
 *       500:
 *         description: Erreur serveur
 */
// GET /api/activities/:id : récupère une activité par son identifiant
router.get('/:id', authenticateToken, async (req, res) => {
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

/**
 * @openapi
 * /api/activities:
 *   post:
 *     summary: Ajoute une nouvelle activité
 *     tags:
 *       - Activities
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActivityInput'
 *     responses:
 *       201:
 *         description: Activité créée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Données invalides ou durée supérieure ou égale à 144
 *       500:
 *         description: Erreur serveur
 */
// POST /api/activities : ajoute une nouvelle activité
router.post('/', authenticateToken, async (req, res) => {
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

/**
 * @openapi
 * /api/activities/{id}:
 *   put:
 *     summary: Met à jour une activité existante
 *     tags:
 *       - Activities
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Identifiant numérique de l'activité
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActivityInput'
 *     responses:
 *       200:
 *         description: Activité mise à jour
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Activity'
 *       400:
 *         description: Identifiant ou données invalides
 *       404:
 *         description: Activité introuvable
 *       500:
 *         description: Erreur serveur
 */
// PUT /api/activities/:id : met à jour une activité existante
router.put('/:id', authenticateToken, async (req, res) => {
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

/**
 * @openapi
 * /api/activities/{id}:
 *   delete:
 *     summary: Supprime une activité
 *     tags:
 *       - Activities
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Identifiant numérique de l'activité
 *     responses:
 *       200:
 *         description: Activité supprimée avec succès
 *       400:
 *         description: Identifiant invalide
 *       404:
 *         description: Activité introuvable
 *       500:
 *         description: Erreur serveur
 */
// DELETE /api/activities/:id : supprime une activité
router.delete('/:id', authenticateToken, async (req, res) => {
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