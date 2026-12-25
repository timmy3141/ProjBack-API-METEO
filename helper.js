// Projet      : API de relevés météo
// Fichier     : helper.js
// Description : Validation des identifiants et des données reçues
// Auteur      : David Vilela

// Limites de l’historique
const HISTORY_LIMIT_DEFAULT = 100;
const HISTORY_LIMIT_MAXIMUM = 1000;

// Vérifie l’identifiant de l’URL
function checkId(req, res, next, id) {
    const number = Number(id);
    if (!Number.isInteger(number) || number < 1 || number > 4294967295) {
        return res.status(400).json({ error: 'Identifiant invalide : un entier positif est attendu.' });
    }
    next();
}

// Vérifie un objet JSON
function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Vérifie un texte de 1 à 100 caractères
function isValidText(value) {
    return typeof value === 'string' && value.trim().length >= 1 && value.trim().length <= 100;
}

// Vérifie un nombre entre deux limites
function isNumberBetween(value, minimum, maximum) {
    return typeof value === 'number' && value >= minimum && value <= maximum;
}

// Vérifie si une mesure est absente
function isMissing(value) {
    return value === undefined || value === null;
}

// Vérifie une mesure facultative
function isValidMeasure(value, minimum, maximum) {
    return isMissing(value) || isNumberBetween(value, minimum, maximum);
}

// Valide la connexion
function validateLogin(credentials) {
    if (!isObject(credentials)) {
        return 'Un objet JSON contenant username et password est obligatoire.';
    }
    if (typeof credentials.username !== 'string' || credentials.username === '') {
        return 'username est obligatoire et doit être un texte.';
    }
    if (typeof credentials.password !== 'string' || credentials.password === '') {
        return 'password est obligatoire et doit être un texte.';
    }
    return null;
}

// Valide une station
function validateStation(station) {
    if (!isObject(station)) {
        return 'Un objet JSON contenant les données de la station est obligatoire.';
    }
    if (!isValidText(station.name)) {
        return 'name doit contenir entre 1 et 100 caractères.';
    }
    if (!isValidText(station.location)) {
        return 'location doit contenir entre 1 et 100 caractères.';
    }
    if (!isNumberBetween(station.altitude, -99999.99, 99999.99)) {
        return 'altitude doit être un nombre compris entre -99999.99 et 99999.99.';
    }
    if (!isNumberBetween(station.latitude, -90, 90)) {
        return 'latitude doit être un nombre compris entre -90 et 90.';
    }
    if (!isNumberBetween(station.longitude, -180, 180)) {
        return 'longitude doit être un nombre compris entre -180 et 180.';
    }
    return null;
}

// Convertit un texte en date UTC
function parseDateTime(value) {
    const date = new Date(value);
    if (typeof value !== 'string' || Number.isNaN(date.getTime())) {
        return null;
    }
    const text = date.toISOString();
    const textWithoutMilliseconds = text.slice(0, 19) + 'Z';
    if (value !== text && value !== textWithoutMilliseconds) {
        return null;
    }
    date.setUTCMilliseconds(0);
    return date;
}

// Valide un relevé
function validateReleve(releve) {
    if (!isObject(releve)) {
        return 'Un objet JSON contenant les données du relevé est obligatoire.';
    }

    const measuredAt = parseDateTime(releve.measured_at);
    if (measuredAt === null) {
        return 'measured_at doit être une date UTC valide au format AAAA-MM-JJTHH:MM:SSZ.';
    }
    const minimumDate = new Date('2020-01-01T00:00:00Z');
    const maximumDate = new Date(Date.now() + 5 * 60 * 1000);
    if (measuredAt < minimumDate || measuredAt > maximumDate) {
        return 'measured_at doit être compris entre le 1er janvier 2020 et maintenant.';
    }

    if (!isValidMeasure(releve.temperature, -999.99, 999.99)) {
        return 'temperature doit être null ou un nombre compris entre -999.99 et 999.99.';
    }
    if (!isValidMeasure(releve.humidity, 0, 100)) {
        return 'humidity doit être null ou un nombre compris entre 0 et 100.';
    }
    if (!isValidMeasure(releve.pressure, 0.01, 9999.99)) {
        return 'pressure doit être null ou un nombre compris entre 0.01 et 9999.99.';
    }
    if (!isValidMeasure(releve.wind_speed, 0, 999.99)) {
        return 'wind_speed doit être null ou un nombre compris entre 0 et 999.99.';
    }
    if (!isValidMeasure(releve.wind_direction, 0, 359)) {
        return 'wind_direction doit être null ou un nombre compris entre 0 et 359.';
    }
    if (!isMissing(releve.wind_direction) && !Number.isInteger(releve.wind_direction)) {
        return 'wind_direction doit être un nombre entier de degrés.';
    }

    if (isMissing(releve.temperature) && isMissing(releve.humidity) && isMissing(releve.pressure)
        && isMissing(releve.wind_speed) && isMissing(releve.wind_direction)) {
        return 'Le relevé doit contenir au moins une mesure.';
    }
    if (releve.wind_speed === 0 && !isMissing(releve.wind_direction)) {
        return 'wind_direction doit être null lorsque wind_speed vaut 0.';
    }
    return null;
}

// Valide les filtres de l’historique
function validateHistoryQuery(query) {
    if (query.from !== undefined && parseDateTime(query.from) === null) {
        return 'from doit être une date UTC valide au format AAAA-MM-JJTHH:MM:SSZ.';
    }
    if (query.to !== undefined && parseDateTime(query.to) === null) {
        return 'to doit être une date UTC valide au format AAAA-MM-JJTHH:MM:SSZ.';
    }
    if (query.from !== undefined && query.to !== undefined
        && parseDateTime(query.from) > parseDateTime(query.to)) {
        return 'from doit être antérieur ou égal à to.';
    }
    if (query.limit !== undefined) {
        const limit = Number(query.limit);
        if (!Number.isInteger(limit) || limit < 1 || limit > HISTORY_LIMIT_MAXIMUM) {
            return 'limit doit être un entier compris entre 1 et ' + HISTORY_LIMIT_MAXIMUM + '.';
        }
    }
    return null;
}

export {
    checkId, parseDateTime, validateLogin, validateStation, validateReleve, validateHistoryQuery,
    HISTORY_LIMIT_DEFAULT
};
