# API de relevés météo

Projet backend réalisé dans le cadre du module 'Proj_Back' au CPNV.

L’API permettra de gérer des stations météo et leurs relevés, puis de consulter l’historique d’une station

## Technologies

- Node.js et Express pour l’API REST.
- MySQL et mysql2 pour les données.
- Swagger pour la documentation des routes.
- Postman pour les tests.
- Nodemon pour le développement.

## Installation

Prérequis : Node.js avec npm, un serveur MySQL démarré et Git.

```bash
npm install
```

## Initialisation de la base

Dans HeidiSQL, ouvrir une session connectée au serveur MySQL et exécuter les fichiers dans cet ordre :

1. `db/schema.sql` pour créer la base `api_meteo` et les tables `station` et `releve`.
2. `db/data.sql` pour ajouter des données fictives.

`db/schema.sql` supprime puis recrée les tables : toutes les données existantes sont perdues. MySQL 8.0.16 ou plus récent est requis pour que les contraintes `CHECK` soient appliquées.

## Conventions des données

- `measured_at` : date et heure de la mesure, toujours en **UTC**.
- Mesures facultatives (`NULL`) : une station n'a pas forcément tous les capteurs, mais un relevé contient au moins une mesure.
- Un seul relevé par station et par instant (`station_id`, `measured_at`).
- Unités : température en °C, humidité en %, pression en hPa mesurée à la station (non ramenée au niveau de la mer), vitesse du vent en km/h, direction du vent en degrés de 0 à 359 (0 = nord, 90 = est).

## Organisation

```text
app.js             Point d’entrée Express
swagger.js         Configuration Swagger
helper.js          Validation des données
routes/            Routes des stations et des relevés
db/                Connexion MySQL, requêtes et scripts SQL
middlewares/       Vérification du token
```

## Démarrage

La commande de démarrage :

```bash
npm run dev
```

## Branches

- `dev` pour les développements en cours.
- `main` pour les versions stables validées.
- `Documentation` pour les documents du projet.
