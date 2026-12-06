# Comment ça se passe
Pour filtrer les activités avec les query parameters name et limit sur GET /api/activities, tu récupères les valeurs via req.query et tu construis la requête SQL dynamiquement avec des paramètres préparés (?).
# Règles appliquées pour GET /api/activities
**Cas 1 (name) :** Si req.query.name est présent, recherche les activités contenant ce texte (LIKE ? avec %${searchName}%).

**Cas 2 (longueur de name ≥ 3) :** Si req.query.name est fourni mais contient moins de 3 caractères (après .trim()), renvoie une erreur 400 Bad Request (message explicite).

**Cas 3 (limit) :** Si req.query.limit est présent, vérifie que c’est un entier strictement positif (>= 1). Si ce n’est pas un nombre valide ou inférieur à 1, renvoie 400 Bad Request ; sinon ajoute LIMIT ? à la requête SQL.

# Mettre à jour la route `GET /` dans `routes/activities.js`