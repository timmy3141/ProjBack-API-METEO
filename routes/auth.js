// Projet      : API de relevés météo
// Fichier     : auth.js
// Description : Route de connexion et création du token
// Auteur      : David Vilela

import express from 'express';
import jwt from 'jsonwebtoken';
import { validateLogin } from '../helper.js';

const authRouter = express.Router();

// Durée du token
const TOKEN_LIFETIME_SECONDS = 3600;

/**
 * @openapi
 * /api/login:
 *   post:
 *     summary: Se connecter et obtenir un token.
 *     tags: [Authentification]
 *     description: Le token est valable une heure. Il est à envoyer dans l’en-tête Authorization des autres requêtes.
 *     security: []
 *     requestBody:
 *       $ref: '#/components/requestBodies/Login'
 *     responses:
 *       200:
 *         description: Connexion réussie.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 expires_in:
 *                   type: integer
 *                   description: Durée de validité en secondes.
 *                   example: 3600
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/LoginFailed'
 *       500:
 *         $ref: '#/components/responses/InternalError'
 */
// Connexion
authRouter.post('/login', (req, res) => {
    const error = validateLogin(req.body);
    if (error) {
        return res.status(400).json({ error });
    }
    const username = req.body.username;
    const password = req.body.password;
    if (username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: 'Nom d’utilisateur ou mot de passe incorrect.' });
    }
    const token = jwt.sign({ sub: username }, process.env.JWT_SECRET, { expiresIn: TOKEN_LIFETIME_SECONDS });
    res.json({ token, expires_in: TOKEN_LIFETIME_SECONDS });
});

export default authRouter;
