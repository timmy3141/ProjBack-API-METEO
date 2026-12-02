// Projet Backend - API météo
// Routes HTTP des stations et documentation OpenAPI.
import express from 'express';
import { db } from '../db/db-stations.js';
import { isValidId, validateStation } from '../helper.js';

const stationsRouter = express.Router();

// Valide les identifiants pour toutes les routes /:id.
stationsRouter.param('id', (req, res, next, id) => {
    if (!isValidId(id)) {
        return res.status(400).json({ error: 'Identifiant invalide : un entier positif est attendu.' });
    }
    next();
});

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
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
stationsRouter.get('/', async (req, res) => {
    const stations = await db.getAllStations();
    res.json({ stations });
});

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
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         $ref: '#/components/responses/Conflict'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
stationsRouter.get('/:id', async (req, res) => {
    const station = await db.getStationById(Number(req.params.id));
    if (!station) {
        return res.status(404).json({ error: 'Station introuvable.' });
    }
    res.json({ station });
});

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

stationsRouter.delete('/:id', async (req, res) => {
    try {
        const affectedRows = await db.deleteStation(Number(req.params.id));
        if (affectedRows === 0) {
            return res.status(404).json({ error: 'Station introuvable.' });
        }
        res.status(204).end();
    } catch (error) {
        // La clé étrangère protège aussi contre un ajout simultané de relevé.
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ error: 'Cette station possède des relevés et ne peut pas être supprimée.' });
        }
        throw error;
    }
});

// Express 5 transmet les erreurs des routes async au gestionnaire de app.js.
export default stationsRouter;
