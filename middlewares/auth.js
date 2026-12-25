// Projet      : API de relevés météo
// Fichier     : auth.js
// Description : Vérification du token d’accès
// Auteur      : David Vilela

import jwt from 'jsonwebtoken';

// Vérifie le token
function verifyToken(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Token manquant. En-tête attendu : Authorization: Bearer <token>.' });
    }
    const token = header.replace('Bearer ', '');
    try {
        jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({ error: 'Token invalide ou expiré.' });
    }
    next();
}

export { verifyToken };
