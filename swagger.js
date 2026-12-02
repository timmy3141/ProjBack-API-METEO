// Projet Backend - API météo
// Génération OpenAPI à partir des commentaires des routes.
import swaggerJsdoc from 'swagger-jsdoc';
import { fileURLToPath } from 'node:url';

const openApiSpecification = swaggerJsdoc({
    failOnErrors: true,
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'API de relevés météo',
            version: '0.1.0',
            description: 'Gestion des stations météo. Première étape : consultation des stations.'
        },
        servers: [{ url: '/' }],
        components: {
            schemas: {
                Station: {
                    type: 'object',
                    required: ['id', 'name', 'location', 'altitude', 'latitude', 'longitude'],
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'Station du collège' },
                        location: { type: 'string', example: 'Sainte-Croix' },
                        altitude: { type: 'number', description: 'Altitude en mètres.', example: 1080 },
                        latitude: { type: 'number', minimum: -90, maximum: 90, example: 46.822 },
                        longitude: { type: 'number', minimum: -180, maximum: 180, example: 6.502 }
                    }
                },
                Error: {
                    type: 'object',
                    required: ['error'],
                    properties: {
                        error: { type: 'string', example: 'Impossible de récupérer les stations.' }
                    }
                }
            }
        }
    },
    apis: [fileURLToPath(new URL('./routes/*.js', import.meta.url)).replaceAll('\\', '/')]
});

export { openApiSpecification };
