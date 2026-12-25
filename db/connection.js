// Projet      : API de relevés météo
// Fichier     : connection.js
// Description : Configuration du pool MySQL partagé entre les entités
// Auteur      : David Vilela

import mysql from 'mysql2/promise';

// Lecture du fichier .env
process.loadEnvFile();

// Connexion à MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    decimalNumbers: true,
    timezone: 'Z'
});

export { pool };
