// Projet      : API de relevés météo
// Fichier     : swagger.js
// Description : Génération OpenAPI à partir des commentaires des routes
// Auteur      : David Vilela

import swaggerJsdoc from 'swagger-jsdoc';

// Réponse d’erreur
function errorResponse(description) {
    return {
        description: description,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } }
    };
}

// Réponse avec un message
function messageResponse(message) {
    return {
        description: message,
        content: { 'application/json': { schema: {
            type: 'object',
            properties: { message: { type: 'string', example: message } }
        } } }
    };
}

// Corps JSON à envoyer
function jsonBody(description, schemaName) {
    return {
        required: true,
        description: description,
        content: { 'application/json': { schema: { $ref: '#/components/schemas/' + schemaName } } }
    };
}

// Format des données
const schemas = {
    Login: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
            username: { type: 'string', example: 'admin' },
            password: { type: 'string', format: 'password' }
        }
    },
    StationInput: {
        type: 'object',
        required: ['name', 'location', 'altitude', 'latitude', 'longitude'],
        properties: {
            name: { type: 'string', minLength: 1, maxLength: 100, example: 'Station du collège' },
            location: { type: 'string', minLength: 1, maxLength: 100, example: 'Sainte-Croix' },
            altitude: { type: 'number', minimum: -99999.99, maximum: 99999.99, description: 'Altitude en mètres, stockée avec deux décimales.', example: 1080 },
            latitude: { type: 'number', minimum: -90, maximum: 90, description: 'Latitude stockée avec six décimales.', example: 46.822 },
            longitude: { type: 'number', minimum: -180, maximum: 180, description: 'Longitude stockée avec six décimales.', example: 6.502 }
        }
    },
    Station: {
        allOf: [
            { type: 'object', required: ['id'], properties: { id: { type: 'integer', example: 1 } } },
            { $ref: '#/components/schemas/StationInput' }
        ]
    },
    ReleveInput: {
        type: 'object',
        required: ['measured_at'],
        properties: {
            measured_at: { type: 'string', format: 'date-time', description: 'Date et heure de la mesure en UTC, entre le 1er janvier 2020 et maintenant.', example: '2026-11-17T13:00:00Z' },
            temperature: { type: 'number', nullable: true, minimum: -999.99, maximum: 999.99, description: 'Température en degrés Celsius.', example: 6.5 },
            humidity: { type: 'number', nullable: true, minimum: 0, maximum: 100, description: 'Humidité relative en pourcentage.', example: 65 },
            pressure: { type: 'number', nullable: true, minimum: 0.01, maximum: 9999.99, description: 'Pression mesurée à la station (non ramenée au niveau de la mer), en hPa.', example: 895.2 },
            wind_speed: { type: 'number', nullable: true, minimum: 0, maximum: 999.99, description: 'Vitesse du vent en km/h.', example: 12 },
            wind_direction: { type: 'integer', nullable: true, minimum: 0, maximum: 359, description: 'Direction du vent en degrés (0 = nord, 90 = est). Doit être null si wind_speed vaut 0.', example: 315 }
        }
    },
    Releve: {
        allOf: [
            {
                type: 'object',
                required: ['id', 'station_id'],
                properties: {
                    id: { type: 'integer', example: 1 },
                    station_id: { type: 'integer', example: 1 }
                }
            },
            { $ref: '#/components/schemas/ReleveInput' }
        ]
    },
    Error: {
        type: 'object',
        required: ['error'],
        properties: { error: { type: 'string', example: 'Station introuvable.' } }
    }
};

// Paramètres des routes
const parameters = {
    StationId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Identifiant entier positif de la station.',
        schema: { type: 'integer', minimum: 1 }
    },
    ReleveId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'Identifiant entier positif du relevé.',
        schema: { type: 'integer', minimum: 1 }
    },
    From: {
        name: 'from',
        in: 'query',
        description: 'Début de la période en UTC, inclus. Exemple : 2026-11-17T00:00:00Z',
        schema: { type: 'string', format: 'date-time' }
    },
    To: {
        name: 'to',
        in: 'query',
        description: 'Fin de la période en UTC, incluse. Exemple : 2026-11-18T00:00:00Z',
        schema: { type: 'string', format: 'date-time' }
    },
    Limit: {
        name: 'limit',
        in: 'query',
        description: 'Nombre maximal de relevés retournés.',
        schema: { type: 'integer', minimum: 1, maximum: 1000, default: 100 }
    }
};

// Corps des requêtes
const requestBodies = {
    Login: jsonBody('Identifiants définis dans le fichier .env du serveur.', 'Login'),
    Station: jsonBody('Tous les champs sont obligatoires.', 'StationInput'),
    Releve: jsonBody('Date de la mesure et au moins une mesure. Une mesure absente vaut null.', 'ReleveInput')
};

// Réponses de l’API
const responses = {
    Updated: messageResponse('Station mise à jour.'),
    ReleveUpdated: messageResponse('Relevé mis à jour.'),
    BadRequest: errorResponse('Identifiant, paramètre, corps JSON ou champs invalides.'),
    Unauthorized: errorResponse('Token manquant, invalide ou expiré.'),
    LoginFailed: errorResponse('Nom d’utilisateur ou mot de passe incorrect.'),
    NotFound: errorResponse('Station introuvable.'),
    Conflict: errorResponse('La station possède des relevés.'),
    ReleveNotFound: errorResponse('Relevé introuvable.'),
    ReleveConflict: errorResponse('Un relevé existe déjà pour cette station à cette date et heure.'),
    InternalError: errorResponse('Une erreur interne est survenue.')
};

// Création de la documentation
const openApiSpecification = swaggerJsdoc({
    failOnErrors: true,
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'API de relevés météo',
            version: '1.0.0',
            description: 'Création, consultation, modification et suppression des stations météo et de leurs relevés.'
        },
        servers: [{ url: '/' }],
        security: [{ bearerAuth: [] }],
        components: {
            securitySchemes: {
                bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
            },
            schemas: schemas,
            parameters: parameters,
            requestBodies: requestBodies,
            responses: responses
        }
    },
    apis: ['./routes/*.js']
});

export { openApiSpecification };
