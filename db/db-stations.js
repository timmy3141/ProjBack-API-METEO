// Projet      : API de relevés météo
// Fichier     : db-stations.js
// Description : Requêtes SQL paramétrées pour les stations
// Auteur      : David Vilela

import { pool } from './connection.js';

const db = {
    // Lire toutes les stations
    getAllStations: async () => {
        const [stations] = await pool.execute('SELECT * FROM station ORDER BY id');
        return stations;
    },

    // Lire une station
    getStationById: async (id) => {
        const [stations] = await pool.execute('SELECT * FROM station WHERE id = ?', [id]);
        return stations[0];
    },

    // Créer une station
    createStation: async (station) => {
        const [result] = await pool.execute(
            'INSERT INTO station (name, location, altitude, latitude, longitude) VALUES (?, ?, ?, ?, ?)',
            [station.name.trim(), station.location.trim(), station.altitude, station.latitude, station.longitude]
        );
        return result.insertId;
    },

    // Modifier une station
    updateStation: async (id, station) => {
        const [result] = await pool.execute(
            'UPDATE station SET name = ?, location = ?, altitude = ?, latitude = ?, longitude = ? WHERE id = ?',
            [station.name.trim(), station.location.trim(), station.altitude, station.latitude, station.longitude, id]
        );
        return result.affectedRows;
    },

    // Supprimer une station
    deleteStation: async (id) => {
        const [result] = await pool.execute('DELETE FROM station WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

export { db };
