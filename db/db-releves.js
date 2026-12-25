// Projet      : API de relevés météo
// Fichier     : db-releves.js
// Description : Requêtes SQL paramétrées pour les relevés
// Auteur      : David Vilela

import { pool } from './connection.js';
import { parseDateTime } from '../helper.js';

// Valeurs à enregistrer
function getReleveValues(releve) {
    return [
        parseDateTime(releve.measured_at),
        releve.temperature ?? null,
        releve.humidity ?? null,
        releve.pressure ?? null,
        releve.wind_speed ?? null,
        releve.wind_direction ?? null
    ];
}

const db = {
    // Lire l’historique d’une station
    getRelevesByStation: async (stationId, from, to, limit) => {
        let sql = 'SELECT * FROM releve WHERE station_id = ?';
        const values = [stationId];
        if (from) {
            sql += ' AND measured_at >= ?';
            values.push(from);
        }
        if (to) {
            sql += ' AND measured_at <= ?';
            values.push(to);
        }
        sql += ' ORDER BY measured_at DESC LIMIT ?';
        values.push(String(limit));

        const [releves] = await pool.execute(sql, values);
        return releves;
    },

    // Lire un relevé
    getReleveById: async (id) => {
        const [releves] = await pool.execute('SELECT * FROM releve WHERE id = ?', [id]);
        return releves[0];
    },

    // Créer un relevé
    createReleve: async (stationId, releve) => {
        const values = getReleveValues(releve);
        values.push(stationId);
        const [result] = await pool.execute(
            'INSERT INTO releve (measured_at, temperature, humidity, pressure, wind_speed, wind_direction, station_id)'
            + ' VALUES (?, ?, ?, ?, ?, ?, ?)',
            values
        );
        return result.insertId;
    },

    // Modifier un relevé
    updateReleve: async (id, releve) => {
        const values = getReleveValues(releve);
        values.push(id);
        const [result] = await pool.execute(
            'UPDATE releve SET measured_at = ?, temperature = ?, humidity = ?, pressure = ?,'
            + ' wind_speed = ?, wind_direction = ? WHERE id = ?',
            values
        );
        return result.affectedRows;
    },

    // Supprimer un relevé
    deleteReleve: async (id) => {
        const [result] = await pool.execute('DELETE FROM releve WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

export { db };
