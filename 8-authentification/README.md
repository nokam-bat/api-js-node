# Comment faire?
Pour sécuriser l'accès aux routes de mon API avec un mot de passe hashé et un jeton JWT (`jsonwebtoked`), on installe `bcrypt` (ou `bcryptjs`) et `jsonwebtoken`:
`npm install bcrypt jsonwebtoken`

on créer la clé secrète: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
Ensuite, on ajoute la clé secrète JWT dans le fichier `.env` et `.en.exemple`.

# 1. créer la table `users` dans `app_activities`

# 2 et 3. Créer les routes `/api/users/signup` et `/api/users/login` dans `routes/users.js`
créer un fichier `routes/users.js` pour :
POST /api/users/signup : vérifie username et password, hashe le mot de passe avec bcrypt.hash(...), insère l’utilisateur en base et renvoie 201 Created (sans renvoyer le hash du mot de passe).

POST /api/users/login : vérifie username et password, compare le mot de passe saisi au hash stocké via bcrypt.compare(...), puis génère un jeton signé avec jwt.sign(...).

# 4. Créer le dossier `Authorization` et le fichier `Authorization/auth.js`

## Explication du fichier auth.js:
**Contexte :**
À la connexion, le serveur vérifie mon mdp et me remet un token/jeton. c'est une chaîne de caratères qui peut contenir mon numéro d'utilisateur. Puis quand l'application demande mon profil, elle envoie ce token avec la demande.
Le code intervient à ce moment: il vérifie le token pour que la suite du code sache quel profil afficher.

**Explication :**
### Qui appelle `authentificateToken` ?
C'est `Express`, l'outil qui reçoit les demandes/requêtes adressées à mon serveur. On dit à Express de faire passer chaque requête de profil par la fonction 
`app.get('/profil', authentificateToken, afficherProfil);`
On lit cette ligne de gauche à droite, "Quand quelqu'un demande `/profil`, exécute `authentificateToken`." C'est ça un **middleware**; une fonction qui intervient en chemin. Express lui donne trois chose: 
* req : la requête reçue. Je peux y lire ce que l'appli a envoyé.
* res : la résponse, je m'en serts pour répondre à l'appli.
* next : une fonction. quand j'écris `next()`, express passe à la suite.
  
### Où se trouve le token?
**dans l'information Authorization qui se trouve dans les en-têtes.**
Voici un exemple où abc représente le token:  
`Authorization: Bearer abc`

`const authheader = req.headers['authorization']` récupère le texte `"Bearer abc"`. La ligne suivante 

```bash
const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
```

peut être lise ainsi:
* `authHeader &&` si l'en-tête existe, regarde la suite
* `startsWith('Bearer ')` Est-ce que le texte commence par Bearer suivi d'un espace?
* Si oui, `slice(7)` enlève les six lettres de `Bearer` et l'espace. Il reste "abc".
* Sinon le code garde la valeur telle quelle. il accepte aussi qu'on lui envoie directement le token.
à ce stade, le code a seulement récupéré le token. si l'ent-ête manque ou que le token est vide, `if (!token)` s'active. `res.status(401).json(...)` envoie le message "accès refusé..." et `return` arrête la fonction.

### comment le serveur vérifie-t-il le token?
`JWT`signifie JSON Web Token. c'est le format du jeton utilisé ici. la première ligne du fichier, `import jwt from 'jsonwebtoken'` charge la bibliothèque qui sait le vérifier. l'appel important est `jwt.verify()`.
Imaginons que le token contient `{ "id": 42}`. Avant d'utiliser ce `42`, le serveur vérifie la signature du token avec la clé secrète. cette vérification permet de détecter si le contenu a changé depuis sa signature. `process.env.JWT_SECRET` est l'endroit où le code lit cette clé dans la configuration du serveur. Si le token contient aussi une date d'expiration, la bilbiothèque le vérifie.
La parite `(err, decoded) => {...}` est une fonction que la bibliothèque appelle avec le résultat. il y a deux chemins:
* la vérification échoue (err) ou elle réussit (decoded).

### que deviennent ces données?
```bash
req.user = decoded;
next();
```
La première ligne ajoute les données vérifiées à la requête en cours. 
La deuxième ligne passe cette requête à `afficherProfil`.
Cete fonction peut alors lire `req.user.id`, obtenir `42` et aller chercher le profil numéro 42. c'est son affectation `req.user=decoded` qui rend l'identifiant dispo à cet endroit.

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

