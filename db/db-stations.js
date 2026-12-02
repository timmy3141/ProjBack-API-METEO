// Projet Backend - API météo
// Requêtes SQL de lecture des stations.
import { pool } from './connection.js';

const db = {
    getAllStations: async () => {
        const [stations] = await pool.execute(
            'SELECT id, name, location, altitude, latitude, longitude FROM station ORDER BY id'
        );
        return stations;
    }
};

export { db };
