# 1. installer swagger et vérifier les vulnérabilités
Installe swagger-jsdoc et swagger-ui-express dans le projet :
`npm install swagger-jsdoc swagger-ui-express`
## si npm signale des vulnérabilités:
`npm audit fix`

# 2. configurer Swagger UI dans `app.js`
En syntaxe ESM ("type": "module"), swagger-jsdoc lit les commentaires JSDoc @openapi (ou @swagger) dans tes fichiers de routes (./routes/*.js).

# 3. Annoter les routes dans `routes/activities.js`
Ajoute les blocs /** @openapi ... */ au-dessus de tes routes dans routes/activities.js. Voici la documentation complète incluant GET /api/activities, GET /api/activities/{id}, POST /api/activities, PUT /api/activities/{id} et DELETE /api/activities/{id} :

# 4. Accéder à la documentation
lancer `npm run start`
Ouvrir `http://localhost:3000/api-docs`
Tester avec le bouton **Try it out**.