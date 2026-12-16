// Projet Backend - API météo
// Requêtes SQL paramétrées pour les relevés.
import { pool } from './connection.js';
import { parseDateTime } from '../helper.js';

const RELEVE_COLUMNS = 'id, station_id, measured_at, temperature, humidity, pressure, wind_speed, wind_direction';

// Valeurs à enregistrer : date convertie en UTC et mesures absentes remplacées par NULL.
function toReleveValues({ measured_at, temperature, humidity, pressure, wind_speed, wind_direction }) {
    return [
        parseDateTime(measured_at),
        temperature ?? null, humidity ?? null, pressure ?? null, wind_speed ?? null, wind_direction ?? null
    ];
}

const db = {
    // Historique d'une station, du plus récent au plus ancien, sur une période facultative.
    getRelevesByStation: async (stationId, { from, to, limit }) => {
        const conditions = ['station_id = ?'];
        const values = [stationId];
        if (from) {
            conditions.push('measured_at >= ?');
            values.push(from);
        }
        if (to) {
            conditions.push('measured_at <= ?');
            values.push(to);
        }
        // Les requêtes préparées de MySQL attendent la limite sous forme de texte.
        values.push(String(limit));
        const [releves] = await pool.execute(
            'SELECT ' + RELEVE_COLUMNS + ' FROM releve WHERE ' + conditions.join(' AND ')
            + ' ORDER BY measured_at DESC LIMIT ?', values
        );
        return releves;
    },

    getReleveById: async (id) => {
        const [releves] = await pool.execute(
            'SELECT ' + RELEVE_COLUMNS + ' FROM releve WHERE id = ?', [id]
        );
        return releves[0];
    },

    createReleve: async (stationId, releve) => {
        const [result] = await pool.execute(
            'INSERT INTO releve (station_id, measured_at, temperature, humidity, pressure, wind_speed, wind_direction)'
            + ' VALUES (?, ?, ?, ?, ?, ?, ?)',
            [stationId, ...toReleveValues(releve)]
        );
        return result.insertId;
    },

    // La station d'un relevé ne change pas : un relevé mal attribué se supprime puis se recrée.
    updateReleve: async (id, releve) => {
        const [result] = await pool.execute(
            'UPDATE releve SET measured_at = ?, temperature = ?, humidity = ?, pressure = ?,'
            + ' wind_speed = ?, wind_direction = ? WHERE id = ?',
            [...toReleveValues(releve), id]
        );
        // mysql2 compte les lignes trouvées, même si les valeurs restent identiques.
        return result.affectedRows;
    },

    deleteReleve: async (id) => {
        const [result] = await pool.execute('DELETE FROM releve WHERE id = ?', [id]);
        return result.affectedRows;
    }
};

export { db };
