# Comment faire?
Pour sécuriser l'accès aux routes de mon API avec un mot de passe hashé et un jeton JWT (`jsonwebtoked`), on installe `bcrypt` (ou `bcryptjs`) et `jsonwebtoken`:
`npm install bcrypt jsonwebtoken`

Ensuite, on ajoute la clé secrète JWT dans le fichier `.env` et `.en.exemple`.

# 1. créer la table `users` dans `app_activities`

# 2 et 3. Créer les routes `/api/users/signup` et `/api/users/login` dans `routes/users.js`
créer un fichier `routes/users.js` pour :
POST /api/users/signup : vérifie username et password, hashe le mot de passe avec bcrypt.hash(...), insère l’utilisateur en base et renvoie 201 Created (sans renvoyer le hash du mot de passe).

POST /api/users/login : vérifie username et password, compare le mot de passe saisi au hash stocké via bcrypt.compare(...), puis génère un jeton signé avec jwt.sign(...).

# 4. Créer le dossier `Authorization` et le fichier `Authorization/auth.js`

# 5. Protéger les routes dans `app.js` et `routes/activities.js`
## Dans `app.js` on monte `usersRouter` sur `/api/users` (en plus de `activitiesRouter`).

``` bash
// Importe le routeur dédié aux utilisateurs
import usersRouter from './routes/users.js';
```

``` bash
// Monte le routeur des utilisateurs sur /api/users
app.use('/api/users', usersRouter);
// Monte le routeur des activités sur /api/activities
app.use('/api/activities', activitiesRouter);
```

## Dans `routes/activities.js`:
Importe authenticateToken depuis ../Authorization/auth.js et passe-le en middleware sur tes routes GET, POST, PUT et DELETE des activités :

``` bash
// Importe le middleware d'authentification par token
import authenticateToken from '../Authorization/auth.js';
```
Et Passe `authenticateToken` juste avant le handler `(req, res) => ...` sur chacune des routes :

``` bash
// GET /api/activities (protégée par token)
router.get('/', authenticateToken, async (req, res) => {
  // ...
});

// GET /api/activities/:id (protégée par token)
router.get('/:id', authenticateToken, async (req, res) => {
  // ...
});

// POST /api/activities (protégée par token)
router.post('/', authenticateToken, async (req, res) => {
  // ...
});

// PUT /api/activities/:id (protégée par token)
router.put('/:id', authenticateToken, async (req, res) => {
  // ...
});

// DELETE /api/activities/:id (protégée par token)
router.delete('/:id', authenticateToken, async (req, res) => {
  // ...
});
```

