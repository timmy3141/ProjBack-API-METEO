// Projet Backend - API météo
// Configuration du pool MySQL partagé entre les entités.
import mysql from 'mysql2/promise';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    decimalNumbers: true,
    // Les DATETIME sont stockés en UTC : mysql2 les lit et les écrit comme des dates UTC,
    // ce qui donne en JSON le format ISO 8601 "2026-11-17T13:00:00.000Z".
    timezone: 'Z'
});

export { pool };
