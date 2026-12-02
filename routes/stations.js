// Projet Backend - API météo
// Routes HTTP des stations et documentation OpenAPI.
import express from 'express';
import { db } from '../db/db-stations.js';

const stationsRouter = express.Router();

/**
 * @openapi
 * /api/stations:
 *   get:
 *     summary: Consulter toutes les stations.
 *     tags: [Stations]
 *     description: Retourne les stations triées par identifiant. Une base sans stations renvoie une liste vide.
 *     responses:
 *       200:
 *         description: Liste des stations.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [stations]
 *               properties:
 *                 stations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Station'
 *       500:
 *         description: Impossible de lire les stations dans la base.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
stationsRouter.get('/', async (req, res) => {
    try {
        const stations = await db.getAllStations();
        res.json({ stations });
    } catch (error) {
        console.error('Lecture des stations impossible :', error.code || error.name);
        res.status(500).json({ error: 'Impossible de récupérer les stations.' });
    }
});

export default stationsRouter;
