// Importe Express pour créer le routeur utilisateur
import express from 'express';
// Importe bcrypt pour le hachage et la vérification des mots de passe
import bcrypt from 'bcrypt';
// Importe jsonwebtoken pour signer et générer les jetons d'authentification
import jwt from 'jsonwebtoken';
// Importe le pool de connexions MySQL
import pool from '../db/db.js';

// Crée l'instance de Router
const router = express.Router();
// Nombre de tours de salage pour bcrypt
const saltRounds = 10;

// POST /api/users/signup : inscrit un nouvel utilisateur avec mot de passe hashé
router.post('/signup', async (req, res) => {
  // Récupère username et password depuis le corps de la requête
  const { username, password } = req.body;

  // Vérifie que username et password sont fournis et non vides
  if (
    typeof username !== 'string' ||
    username.trim() === '' ||
    typeof password !== 'string' ||
    password.trim() === ''
  ) {
    return res.status(400).json({
      message: 'Les champs username et password sont obligatoires.'
    });
  }

  try {
    // Génère le hash sécurisé du mot de passe
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Insère l'utilisateur dans la table users
    const [result] = await pool.query(
      'INSERT INTO users (username, password) VALUES (?, ?)',
      [username.trim(), hashedPassword]
    );

    // Retourne le statut 201 avec l'identifiant et le nom d'utilisateur créés
    res.status(201).json({
      message: 'Utilisateur créé avec succès.',
      user: {
        id: result.insertId,
        username: username.trim()
      }
    });
  } catch (err) {
    // Gère le cas où le nom d'utilisateur existe déjà (contrainte UNIQUE)
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'Ce nom d\'utilisateur existe déjà.'
      });
    }
    console.error('Erreur POST /api/users/signup :', err.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la création de l\'utilisateur.'
    });
  }
});

// POST /api/users/login : authentifie l'utilisateur et retourne un token JWT
router.post('/login', async (req, res) => {
  // Récupère username et password depuis le corps de la requête
  const { username, password } = req.body;

  // Vérifie la présence des identifiants
  if (
    typeof username !== 'string' ||
    username.trim() === '' ||
    typeof password !== 'string' ||
    password.trim() === ''
  ) {
    return res.status(400).json({
      message: 'Les champs username et password sont obligatoires.'
    });
  }

  try {
    // Recherche l'utilisateur correspondant en base de données
    const [rows] = await pool.query(
      'SELECT id, username, password FROM users WHERE username = ?',
      [username.trim()]
    );

    // Si aucun utilisateur n'est trouvé, renvoie 401
    if (rows.length === 0) {
      return res.status(401).json({
        message: 'Identifiants invalides.'
      });
    }

    const user = rows[0];

    // Compare le mot de passe en clair avec le hash enregistré en base
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Identifiants invalides.'
      });
    }

    // Génère le token JWT contenant l'id et le username de l'utilisateur
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    // Retourne le token au client
    res.json({
      message: 'Connexion réussie.',
      token
    });
  } catch (err) {
    console.error('Erreur POST /api/users/login :', err.message);
    res.status(500).json({
      message: 'Erreur serveur lors de la connexion.'
    });
  }
});

// Exporte le routeur utilisateur
export default router;