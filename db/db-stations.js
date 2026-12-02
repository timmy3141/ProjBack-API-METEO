// Projet Backend - API météo
// Requêtes SQL paramétrées pour les stations.
import { pool } from './connection.js';

const db = {
    getAllStations: async () => {
        const [stations] = await pool.execute(
            'SELECT id, name, location, altitude, latitude, longitude FROM station ORDER BY id'
        );
        return stations;
    },

    getStationById: async (id) => {
        const [stations] = await pool.execute(
            'SELECT id, name, location, altitude, latitude, longitude FROM station WHERE id = ?', [id]
        );
        return stations[0];
    },

    createStation: async ({ name, location, altitude, latitude, longitude }) => {
        const [result] = await pool.execute(
            'INSERT INTO station (name, location, altitude, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
            [name.trim(), location.trim(), altitude, latitude, longitude]
        );
        return result.insertId;
    },

    updateStation: async (id, { name, location, altitude, latitude, longitude }) => {
        const [result] = await pool.execute(
            'UPDATE station SET name = ?, location = ?, altitude = ?, latitude = ?, longitude = ? WHERE id = ?',
            [name.trim(), location.trim(), altitude, latitude, longitude, id]
        );
        // mysql2 compte les lignes trouvées, même si les valeurs restent identiques.
        return result.affectedRows;
    },

    deleteStation: async (id) => {
        const [result] = await pool.execute('DELETE FROM station WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

export { db };
