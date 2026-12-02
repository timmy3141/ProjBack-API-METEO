// Projet Backend - API météo
// Génération OpenAPI à partir des commentaires des routes.
import swaggerJsdoc from 'swagger-jsdoc';
import { fileURLToPath } from 'node:url';

const stationProperties = {
    name: { type: 'string', minLength: 1, maxLength: 100, example: 'Station du collège' },
    location: { type: 'string', minLength: 1, maxLength: 100, example: 'Sainte-Croix' },
    altitude: { type: 'number', minimum: -99999.99, maximum: 99999.99, description: 'Altitude en mètres, stockée avec deux décimales.', example: 1080 },
    latitude: { type: 'number', minimum: -90, maximum: 90, description: 'Latitude stockée avec six décimales.', example: 46.822 },
    longitude: { type: 'number', minimum: -180, maximum: 180, description: 'Longitude stockée avec six décimales.', example: 6.502 }
};

const openApiSpecification = swaggerJsdoc({
    failOnErrors: true,
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'API de relevés météo',
            version: '0.2.0',
            description: 'Création, consultation, modification et suppression des stations météo.'
        },
        servers: [{ url: '/' }],
        components: {
            schemas: {
                StationInput: {
                    type: 'object',
                    required: Object.keys(stationProperties),
                    properties: stationProperties
                },
                Station: {
                    type: 'object',
                    required: ['id', ...Object.keys(stationProperties)],
                    properties: {
                        id: { type: 'integer', minimum: 1, maximum: 4294967295, readOnly: true, example: 1 },
                        ...stationProperties
                    }
                },
                Error: {
                    type: 'object',
                    required: ['error'],
                    properties: { error: { type: 'string', example: 'Station introuvable.' } }
                }
            },
            parameters: {
                StationId: {
                    name: 'id',
                    in: 'path',
                    required: true,
                    description: 'Identifiant entier positif de la station.',
                    schema: { type: 'integer', minimum: 1, maximum: 4294967295 }
                }
            },
            requestBodies: {
                Station: {
                    required: true,
                    description: 'Nom, lieu, altitude, latitude et longitude. Les textes sont nettoyés des espaces en début et fin. Les champs supplémentaires sont ignorés.',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/StationInput' } } }
                }
            },
            responses: {
                Updated: {
                    description: 'Station mise à jour, y compris si les valeurs sont identiques.',
                    content: { 'application/json': { schema: {
                        type: 'object',
                        properties: { message: { type: 'string', example: 'Station mise à jour.' } }
                    } } }
                },
                ...Object.fromEntries([
                    ['BadRequest', 'Identifiant, corps JSON ou champs invalides.'],
                    ['NotFound', 'Station introuvable.'],
                    ['Conflict', 'La station possède des relevés.'],
                    ['InternalError', 'Une erreur interne est survenue.']
                ].map(([name, description]) => [name, {
                    description,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
                }]))
            }
        }
    },
    apis: [fileURLToPath(new URL('./routes/*.js', import.meta.url)).replaceAll('\\', '/')]
});

export { openApiSpecification };
