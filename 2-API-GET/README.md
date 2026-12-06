# 1. Installer et tester express
`npm install express --save`
## dans package.json
ajouter la ligne `"type": "module",`
=> module permets d'utiliser des `.mjs` en plus des `.j`

# 2. installer nodemon
`npm install nodemon --save-dev`
## dans package.json
ajouter, dans la partie scripte, une entrée pour le démarrage du projet :

``` bash
"scripts": {
  "test": "echo \"Error: no test specified\" && exit 1",
  "start" : "nodemon app.js"
},

```

Ansi, nodemon lancera le projet au lieu de node.

# `npm run start`

# 3. créer des routes
on créer un répertoire `db` avec un fichier de `mock-activities.js`

## dans app.js
importer les données et exposer l'endpoint `GET /api/activities` en renvoyant duJSON avec `res.json()`

# 4. tester avec postman ou curl
`curl http://localhost:3000/api/activities`

# 5. créer la redirection `/api` -> `/`
ajouter dans app.js

# 6. refactoring
créer un répertoire `routes` et y ajouer un fichier activities.js et y déplacer la gestion des routes concernant l'API de gestion des activités.
La gestion des routes de base reste dans `app.js`.
## créer un Router
dans `app.js` ajouter : `app.use('/api/contacts', contactsRouter);` et l'import adéquoit.
Adapter le lien et le nom d router à la gestion d'événements.

# 7. Ajouter une route pour afficher une activié via son identifiant
dans `activities.js` 