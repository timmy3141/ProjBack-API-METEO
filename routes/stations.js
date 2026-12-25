// Projet      : API de relevés météo
// Fichier     : stations.js
// Description : Routes HTTP des stations et documentation OpenAPI
// Auteur      : David Vilela

import express from 'express';
import { db } from '../db/db-stations.js';
import { checkId, validateStation } from '../helper.js';

const stationsRouter = express.Router();

// Vérification de l’identifiant
stationsRouter.param('id', checkId);

/**
 * @openapi
 * /api/stations:
 *   get:
 *     summary: Consulter toutes les stations.
 *     tags: [Stations]
 *     description: Retourne les stations triées par identifiant, ou une liste vide.
 *     responses:
 *       200:
 *         description: Liste des stations.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 stations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Station'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   post:
 *     summary: Créer une station.
 *     tags: [Stations]
 *     requestBody:
 *       $ref: '#/components/requestBodies/Station'
 *     responses:
 *       201:
 *         description: Station créée. Son identifiant est généré par MySQL.
 *         headers:
 *           Location:
 *             schema:
 *               type: string
 *             description: URL de la nouvelle station.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 5
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
// Lire toutes les stations
stationsRouter.get('/', async (req, res) => {
    const stations = await db.getAllStations();
    res.json({ stations });
});

// Créer une station
stationsRouter.post('/', async (req, res) => {
    const error = validateStation(req.body);
    if (error) {
        return res.status(400).json({ error });
    }
    const id = await db.createStation(req.body);
    res.location('/api/stations/' + id).status(201).json({ id });
});

/**
 * @openapi
 * /api/stations/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/StationId'
 *   get:
 *     summary: Consulter une station par identifiant.
 *     tags: [Stations]
 *     responses:
 *       200:
 *         description: Station trouvée.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 station:
 *                   $ref: '#/components/schemas/Station'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   put:
 *     summary: Modifier les cinq champs d’une station.
 *     tags: [Stations]
 *     description: Tous les champs sont obligatoires. Les identifiants restent gérés par le serveur.
 *     requestBody:
 *       $ref: '#/components/requestBodies/Station'
 *     responses:
 *       200:
 *         $ref: '#/components/responses/Updated'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   delete:
 *     summary: Supprimer une station sans relevés.
 *     tags: [Stations]
 *     responses:
 *       204:
 *         description: Station supprimée, réponse sans corps.
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
// Lire une station
stationsRouter.get('/:id', async (req, res) => {
    const station = await db.getStationById(Number(req.params.id));
    if (!station) {
        return res.status(404).json({ error: 'Station introuvable.' });
    }
    res.json({ station });
});

// Modifier une station
stationsRouter.put('/:id', async (req, res) => {
    const error = validateStation(req.body);
    if (error) {
        return res.status(400).json({ error });
    }
    const affectedRows = await db.updateStation(Number(req.params.id), req.body);
    if (affectedRows === 0) {
        return res.status(404).json({ error: 'Station introuvable.' });
    }
    res.json({ message: 'Station mise à jour.' });
});

// Supprimer une station
stationsRouter.delete('/:id', async (req, res) => {
    try {
        const affectedRows = await db.deleteStation(Number(req.params.id));
        if (affectedRows === 0) {
            return res.status(404).json({ error: 'Station introuvable.' });
        }
        res.status(204).end();
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ error: 'Cette station possède des relevés et ne peut pas être supprimée.' });
        }
        throw error;
    }
});

export default stationsRouter;
