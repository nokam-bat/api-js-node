# Pour écrire (POST-PUT-DELETE) faut activer le middleware express.json()
pour écrire dans `routes/activities.js` il faut activer le middleware `express.json()` dans`app.js` afin qu'Express puisse lire les corps de requêtes JSON (req.body).

# 1. activer express.json dans app.js
Sans app.use(express.json()), req.body vaut undefined lors des requêtes POST et PUT. Ajoute cette ligne avant app.use('/api/activities', activitiesRouter)
# 2. implémenter POST-PUT-DELETE dans `routes/activities,js`
ajouter les 3 nouvelles routes
