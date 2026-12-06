# 1. installer mysql2
`npm install mysql2`

# 2. créer un scirp sql créant une bd app_activities et une table activities.
`db/init.sql`
# 3. ajouter l'insertion des données dans la table activities
# 4. tester le script en le lançant dans HeidiSQL

# 5. Connexion à la BD et routes CRUD avec mysql2
Avec mysql2/promise, createPool(...) gère un pool de connexions réutilisables et permet d’utiliser async/await proprement. Les requêtes paramétrées avec ? évitent l’injection SQL et séparent bien les valeurs des requêtes.

## Configuration de la connexion (db/db.js)
adapter user et password selon ma configuration.

## Mettre à jour routes/activities.js

**important:**
Clé primaire : Avec INT AUTO_INCREMENT PRIMARY KEY côté MySQL, c’est la base qui génère l’id de façon fiable lors d’un INSERT (result.insertId), plus besoin de calculer le maximum manuellement dans le code.

Alias SQL (start_date AS startDate) : Permet de garder le nom de colonne en snake_case dans MySQL tout en conservant startDate dans tes réponses JSON.

Gestion d’erreurs (try / catch) : Comme indiqué dans l’énoncé, les blocs try / catch et codes d’erreur MySQL sont laissés pour l’étape suivante.