// Charge les variables d'environnement depuis le fichier .env
import 'dotenv/config';
// Importe l'API promise de mysql2
import mysql from 'mysql2/promise';

// Crée le pool de connexions à partir des variables d'environnement
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

// Teste la connexion initiale à la base de données
pool.getConnection()
  .then((connection) => {
    console.log('Connexion à la base de données MySQL réussie.');
    // Libère la connexion vers le pool
    connection.release();
  })
  .catch((err) => {
    // Affiche l'erreur en cas de mauvais mot de passe, hôte invalide ou base inexistante
    console.error('Erreur de connexion à la base de données MySQL :', err.message);
  });

// Exporte le pool pour les routes
export default pool;