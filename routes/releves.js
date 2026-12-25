// Projet      : API de relevés météo
// Fichier     : releves.js
// Description : Routes HTTP des relevés et documentation OpenAPI
// Auteur      : David Vilela

import express from 'express';
import { db } from '../db/db-releves.js';
import { db as stationsDb } from '../db/db-stations.js';
import {
    checkId, parseDateTime, validateReleve, validateHistoryQuery, HISTORY_LIMIT_DEFAULT
} from '../helper.js';

const relevesRouter = express.Router();

// Vérification des identifiants
relevesRouter.param('stationId', checkId);
relevesRouter.param('id', checkId);

const DUPLICATE_MESSAGE = 'Un relevé existe déjà pour cette station à cette date et heure.';

/**
 * @openapi
 * /api/stations/{id}/releves:
 *   parameters:
 *     - $ref: '#/components/parameters/StationId'
 *   get:
 *     summary: Consulter l’historique des relevés d’une station.
 *     tags: [Relevés]
 *     description: Retourne les relevés du plus récent au plus ancien, ou une liste vide.
 *     parameters:
 *       - $ref: '#/components/parameters/From'
 *       - $ref: '#/components/parameters/To'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200:
 *         description: Historique de la station.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 releves:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Releve'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   post:
 *     summary: Ajouter un relevé à une station.
 *     tags: [Relevés]
 *     requestBody:
 *       $ref: '#/components/requestBodies/Releve'
 *     responses:
 *       201:
 *         description: Relevé créé. Son identifiant est généré par MySQL.
 *         headers:
 *           Location:
 *             schema:
 *               type: string
 *             description: URL du nouveau relevé.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 11
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/ReleveConflict'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
// Lire l’historique d’une station
relevesRouter.get('/stations/:stationId/releves', async (req, res) => {
    const error = validateHistoryQuery(req.query);
    if (error) {
        return res.status(400).json({ error });
    }
    const stationId = Number(req.params.stationId);
    const station = await stationsDb.getStationById(stationId);
    if (!station) {
        return res.status(404).json({ error: 'Station introuvable.' });
    }
    const from = parseDateTime(req.query.from);
    const to = parseDateTime(req.query.to);
    const limit = Number(req.query.limit ?? HISTORY_LIMIT_DEFAULT);
    const releves = await db.getRelevesByStation(stationId, from, to, limit);
    res.json({ releves });
});

// Créer un relevé
relevesRouter.post('/stations/:stationId/releves', async (req, res) => {
    const error = validateReleve(req.body);
    if (error) {
        return res.status(400).json({ error });
    }
    try {
        const id = await db.createReleve(Number(req.params.stationId), req.body);
        res.location('/api/releves/' + id).status(201).json({ id });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(404).json({ error: 'Station introuvable.' });
        }
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: DUPLICATE_MESSAGE });
        }
        throw error;
    }
});

/**
 * @openapi
 * /api/releves/{id}:
 *   parameters:
 *     - $ref: '#/components/parameters/ReleveId'
 *   get:
 *     summary: Consulter un relevé par identifiant.
 *     tags: [Relevés]
 *     responses:
 *       200:
 *         description: Relevé trouvé.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 releve:
 *                   $ref: '#/components/schemas/Releve'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/ReleveNotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   put:
 *     summary: Modifier la date et les mesures d’un relevé.
 *     tags: [Relevés]
 *     description: Le relevé est entièrement remplacé, une mesure absente devient null. La station ne peut pas être modifiée.
 *     requestBody:
 *       $ref: '#/components/requestBodies/Releve'
 *     responses:
 *       200:
 *         $ref: '#/components/responses/ReleveUpdated'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/ReleveNotFound'
 *       409:
 *         $ref: '#/components/responses/ReleveConflict'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 *   delete:
 *     summary: Supprimer un relevé.
 *     tags: [Relevés]
 *     responses:
 *       204:
 *         description: Relevé supprimé, réponse sans corps.
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/ReleveNotFound'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
// Lire un relevé
relevesRouter.get('/releves/:id', async (req, res) => {
    const releve = await db.getReleveById(Number(req.params.id));
    if (!releve) {
        return res.status(404).json({ error: 'Relevé introuvable.' });
    }
    res.json({ releve });
});

// Modifier un relevé
relevesRouter.put('/releves/:id', async (req, res) => {
    const error = validateReleve(req.body);
    if (error) {
        return res.status(400).json({ error });
    }
    try {
        const affectedRows = await db.updateReleve(Number(req.params.id), req.body);
        if (affectedRows === 0) {
            return res.status(404).json({ error: 'Relevé introuvable.' });
        }
        res.json({ message: 'Relevé mis à jour.' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: DUPLICATE_MESSAGE });
        }
        throw error;
    }
});

// Supprimer un relevé
relevesRouter.delete('/releves/:id', async (req, res) => {
    const affectedRows = await db.deleteReleve(Number(req.params.id));
    if (affectedRows === 0) {
        return res.status(404).json({ error: 'Relevé introuvable.' });
    }
    res.status(204).end();
});

export default relevesRouter;
