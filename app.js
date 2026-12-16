// Projet Backend - API météo
// Point d’entrée du serveur Express.
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import stationsRouter from './routes/stations.js';
import relevesRouter from './routes/releves.js';
import { openApiSpecification } from './swagger.js';

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'API de relevés météo', documentation: '/api-docs' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpecification));
app.use('/api/stations', stationsRouter);
// Routes /api/stations/:stationId/releves et /api/releves/:id.
app.use('/api', relevesRouter);

app.use((req, res) => {
    res.status(404).json({ error: 'Ressource introuvable.' });
});

app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Le corps JSON est invalide.' });
    }
    console.error('Erreur interne :', error.code || error.name);
    res.status(500).json({ error: 'Une erreur interne est survenue.' });
});

app.listen(port, () => {
    console.log('API météo disponible sur http://localhost:' + port);
});
