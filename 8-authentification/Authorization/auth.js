// Importe le module jsonwebtoken pour vérifier les tokens JWT
import jwt from 'jsonwebtoken';

// Définit le middleware Express d'authentification par token
const authenticateToken = (req, res, next) => {
  // Récupère l'en-tête Authorization de la requête HTTP
  const authHeader = req.headers['authorization'];
  // Extrait le token situé après "Bearer " si l'en-tête est présent
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  // Vérifie si un token a bien été fourni
  if (!token) {
    // Renvoie une erreur 401 (Unauthorized) si le token est absent
    return res.status(401).json({ message: 'Accès refusé : token manquant.' });
  }

  // Vérifie la signature et la validité du token avec la clé secrète JWT
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    // Vérifie si jwt.verify a retourné une erreur (token expiré, modifié ou invalide)
    if (err) {
      // Renvoie une erreur 403 (Forbidden) si le token n'est pas valide
      return res.status(403).json({ message: 'Token invalide ou expiré.' });
    }

    // Attache les informations décodées de l'utilisateur à l'objet req
    req.user = decoded;
    // Passe la main au middleware ou à la route suivante
    next();
  });
};

// Exporte le middleware en ES Modules
export default authenticateToken;