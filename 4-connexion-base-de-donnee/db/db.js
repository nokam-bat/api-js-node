// Importe l'API promise de mysql2 pour utiliser async/await
import mysql from 'mysql2/promise';

// Crée un pool de connexions vers la base app_activities
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'app_activities',
  waitForConnections: true,
  connectionLimit: 10
});

// Exporte le pool pour l'utiliser dans les routes
export default pool;