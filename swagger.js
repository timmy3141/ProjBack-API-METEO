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

// Une mesure absente ou null signifie que la station ne l'a pas relevée.
const releveProperties = {
    measured_at: { type: 'string', format: 'date-time', description: 'Date et heure complètes avec fuseau horaire (Z ou ±HH:MM), entre le 1er janvier 2020 et maintenant. Enregistrée en UTC, à la seconde.', example: '2026-11-17T13:00:00Z' },
    temperature: { type: 'number', nullable: true, minimum: -999.99, maximum: 999.99, description: 'Température en degrés Celsius.', example: 6.5 },
    humidity: { type: 'number', nullable: true, minimum: 0, maximum: 100, description: 'Humidité relative en pourcentage.', example: 65 },
    pressure: { type: 'number', nullable: true, minimum: 0.01, maximum: 9999.99, description: 'Pression mesurée à la station (non ramenée au niveau de la mer), en hPa.', example: 895.2 },
    wind_speed: { type: 'number', nullable: true, minimum: 0, maximum: 999.99, description: 'Vitesse du vent en km/h.', example: 12 },
    wind_direction: { type: 'integer', nullable: true, minimum: 0, maximum: 359, description: 'Direction du vent en degrés (0 = nord, 90 = est). Doit être null si wind_speed vaut 0.', example: 315 }
};

const dateTimeQueryParameter = (name, description) => ({
    name,
    in: 'query',
    required: false,
    description: description + ' Date complète avec fuseau horaire ; dans une URL, le signe + s’écrit %2B.',
    schema: { type: 'string', format: 'date-time', example: '2026-11-17T00:00:00Z' }
});

const openApiSpecification = swaggerJsdoc({
    failOnErrors: true,
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'API de relevés météo',
            version: '0.3.0',
            description: 'Création, consultation, modification et suppression des stations météo et de leurs relevés.'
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
                ReleveInput: {
                    type: 'object',
                    required: ['measured_at'],
                    properties: releveProperties
                },
                Releve: {
                    type: 'object',
                    required: ['id', 'station_id', ...Object.keys(releveProperties)],
                    properties: {
                        id: { type: 'integer', minimum: 1, maximum: 4294967295, readOnly: true, example: 1 },
                        station_id: { type: 'integer', minimum: 1, maximum: 4294967295, readOnly: true, example: 1 },
                        ...releveProperties,
                        measured_at: { ...releveProperties.measured_at, description: 'Date et heure de la mesure en UTC.', example: '2026-11-17T13:00:00.000Z' }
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
                },
                ReleveId: {
                    name: 'id',
                    in: 'path',
                    required: true,
                    description: 'Identifiant entier positif du relevé.',
                    schema: { type: 'integer', minimum: 1, maximum: 4294967295 }
                },
                From: dateTimeQueryParameter('from', 'Début de la période, inclus.'),
                To: dateTimeQueryParameter('to', 'Fin de la période, incluse.'),
                Limit: {
                    name: 'limit',
                    in: 'query',
                    required: false,
                    description: 'Nombre maximal de relevés retournés.',
                    schema: { type: 'integer', minimum: 1, maximum: 1000, default: 100 }
                }
            },
            requestBodies: {
                Station: {
                    required: true,
                    description: 'Nom, lieu, altitude, latitude et longitude. Les textes sont nettoyés des espaces en début et fin. Les champs supplémentaires sont ignorés.',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/StationInput' } } }
                },
                Releve: {
                    required: true,
                    description: 'Date de la mesure et au moins une mesure. Les mesures absentes valent null. Les champs supplémentaires sont ignorés.',
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/ReleveInput' } } }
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
                ReleveUpdated: {
                    description: 'Relevé mis à jour, y compris si les valeurs sont identiques.',
                    content: { 'application/json': { schema: {
                        type: 'object',
                        properties: { message: { type: 'string', example: 'Relevé mis à jour.' } }
                    } } }
                },
                ...Object.fromEntries([
                    ['BadRequest', 'Identifiant, paramètre, corps JSON ou champs invalides.'],
                    ['NotFound', 'Station introuvable.'],
                    ['Conflict', 'La station possède des relevés.'],
                    ['ReleveNotFound', 'Relevé introuvable.'],
                    ['ReleveConflict', 'Un relevé existe déjà pour cette station à cette date et heure.'],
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
