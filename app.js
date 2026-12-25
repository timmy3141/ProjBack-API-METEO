// Projet      : API de relevés météo
// Fichier     : app.js
// Description : Point d’entrée du serveur Express
// Auteur      : David Vilela

import express from 'express';
import swaggerUi from 'swagger-ui-express';
import authRouter from './routes/auth.js';
import stationsRouter from './routes/stations.js';
import relevesRouter from './routes/releves.js';
import { verifyToken } from './middlewares/auth.js';
import { openApiSpecification } from './swagger.js';

// Vérification du fichier .env
if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    console.error('ADMIN_USERNAME, ADMIN_PASSWORD et JWT_SECRET doivent être remplis dans le fichier .env.');
    process.exit(1);
}

// Création du serveur
const app = express();
const port = Number(process.env.PORT || 3001);

app.use(express.json());

// Page d’accueil
app.get('/', (req, res) => {
    res.json({ message: 'API de relevés météo', documentation: '/api-docs' });
});

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpecification));
// Route publique
app.use('/api', authRouter);
// Routes protégées par le token
app.use('/api', verifyToken);
app.use('/api/stations', stationsRouter);
app.use('/api', relevesRouter);

// Route inconnue
app.use((req, res) => {
    res.status(404).json({ error: 'Ressource introuvable.' });
});

// Gestion des erreurs
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Le corps JSON est invalide.' });
    }
    if (error.status >= 400 && error.status < 500) {
        return res.status(error.status).json({ error: 'La requête est invalide.' });
    }
    console.error('Erreur interne :', error.code || error.name);
    res.status(500).json({ error: 'Une erreur interne est survenue.' });
});

// Démarrage du serveur
app.listen(port, () => {
    console.log('API météo disponible sur http://localhost:' + port);
});
