# Ce qui se passe sans gestion d'erreurs
URL non définie : Express répond par défaut avec un statut 404 et une page HTML brute (Cannot GET /...), au lieu d'un JSON cohérent avec une API REST.

ID inexistant ou invalide : Si l'ID n'est pas traité ou mal validé, la route peut renvoyer undefined, provoquer une erreur SQL ou renvoyer un statut ambigu.

Exception SQL / panne BD : Une requête await pool.query(...) qui échoue (table inexistante, connexion refusée, mauvais mot de passe) rejette la promesse (Promise rejection). Sans try / catch, la requête reste bloquée ou plante le processus Node.js selon la configuration.

# 1. Connexion à la base de données via `.env`
installer le pakcage dotenv (ou utiliser --env-file=.env):
`npm install dotenv`

## ajouter .env dans .gitignore
mettre dans `.env` :

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=app_activities
```

## mettre node_modules/ dans .gitignore

## charger .env avec dotenv/config
dans `db/db.js` on chrage en important `dotenv/config` et on vérifie la connexion au démarrage avec `.getConnection()` pour détecter direct un mauvais mot de passe ou une BD inexistante.

# 2. Gestion des routes non définies dans `app.js`
placer un middleware catch-all **après** toutes les routes valides (/, /api, /api/activities) afin de renvoyer un `404` JSON propre pour toute URL inconnue.

# 3. Validation des données et gestion des erreurs dans `routes/activities.js`
Les règles à appliquers:
* **ID numérique :** Une fonction parseActivityId(rawId) vérifie que l'identifiant est un entier strictement positif (/^\d+$/). Si ce n'est pas un nombre valide, elle renvoie 400 Bad Request.

* **Champs non vides (POST et PUT) :** Vérifie que name (chaîne non vide après .trim()), startDate (non vide) et duration (nombre valide) sont présents ; sinon renvoie 400 Bad Request.

* **Durée inférieure à 144 :** Vérifie que duration est strictement inférieur à 144 (moins de 144) ; sinon renvoie 400 Bad Request.

* **ID inexistant (GET /:id, PUT /:id, DELETE /:id) :** Renvoie 404 Not Found lorsque rows.length === 0 ou result.affectedRows === 0.

* **Exceptions SQL (GET, GET /:id, POST, PUT /:id, DELETE /:id) :** Chaque route est enveloppée dans un bloc try / catch qui renvoie un statut 500 Internal Server Error en cas d'exception (ex. table inexistante).

# 4. tester chaque cas d'erreurs
**Connexion BD impossible :** Modifie temporairement DB_PASSWORD ou DB_NAME dans .env et relance npm run start : le message d'erreur de connexion s'affiche en console.

**Erreur 500 sur une route :** Remplace temporairement FROM activities par FROM activities_inexistante dans une requête GET, POST, PUT ou DELETE, puis appelle l'endpoint : tu obtiens le statut 500 et le message JSON d'erreur serveur (pense à remettre activities ensuite).

**Erreur 404 sur un ID :** Appelle GET, PUT ou DELETE sur /api/activities/9999 : tu obtiens le statut 404.

**Erreur 404 sur une URL inconnue :** Appelle GET /api/inconnue : tu obtiens le statut 404 au format JSON.

**Erreur 400 de validation :** Envoie un POST ou PUT avec duration: 144 (ou 150), un name vide "", ou un ID non numérique comme /api/activities/abc.