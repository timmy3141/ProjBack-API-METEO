// Projet Backend - API météo
// Validation des identifiants et des données des stations et des relevés.
function isValidId(value) {
    return /^[1-9]\d*$/.test(value) && Number(value) <= 4294967295;
}

function validateStation(station) {
    if (!station || typeof station !== 'object' || Array.isArray(station)) {
        return 'Un objet JSON contenant les données de la station est obligatoire.';
    }
    for (const field of ['name', 'location']) {
        if (typeof station[field] !== 'string' || !station[field].trim()
            || Array.from(station[field].trim()).length > 100) {
            return field + ' doit contenir entre 1 et 100 caractères.';
        }
    }
    for (const [field, minimum, maximum] of [
        ['altitude', -99999.99, 99999.99],
        ['latitude', -90, 90],
        ['longitude', -180, 180]
    ]) {
        if (typeof station[field] !== 'number' || !Number.isFinite(station[field])
            || station[field] < minimum || station[field] > maximum) {
            return field + ' doit être un nombre compris entre ' + minimum + ' et ' + maximum + '.';
        }
    }
    return null;
}

// Date complète avec fuseau horaire obligatoire : AAAA-MM-JJTHH:MM:SS, millisecondes facultatives, puis Z ou ±HH:MM.
const DATE_TIME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(?:Z|[+-](\d{2}):(\d{2}))$/;
const DATE_TIME_FORMAT = 'AAAA-MM-JJTHH:MM:SS avec fuseau horaire (Z ou ±HH:MM)';

// Retourne la date en UTC, tronquée à la seconde comme la colonne DATETIME, ou null si elle est invalide.
// Le calendrier est vérifié ici, car Date.parse accepte des dates impossibles comme le 30 février.
function parseDateTime(value) {
    const parts = typeof value === 'string' ? DATE_TIME_PATTERN.exec(value) : null;
    if (!parts) {
        return null;
    }
    const [year, month, day, hour, minute, second] = parts.slice(1, 7).map(Number);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (month < 1 || month > 12 || day < 1 || day > daysInMonth
        || hour > 23 || minute > 59 || second > 59) {
        return null;
    }
    // Décalage horaire absent avec Z : les deux groupes valent alors undefined.
    if (parts[7] !== undefined && (Number(parts[7]) > 14 || Number(parts[8]) > 59)) {
        return null;
    }
    return new Date(Math.floor(Date.parse(value) / 1000) * 1000);
}

// Une mesure ne peut pas être antérieure à 2020 ni dans le futur (marge de 5 minutes pour les horloges décalées).
// Cela écarte les relevés d'une station dont l'horloge n'a pas été synchronisée.
const MEASURED_AT_MINIMUM = Date.UTC(2020, 0, 1);
const MEASURED_AT_FUTURE_MARGIN = 5 * 60 * 1000;

// Mesures facultatives d'un relevé : [champ, minimum, maximum].
// Les bornes reprennent les contraintes CHECK et la capacité des colonnes DECIMAL,
// pour qu'une valeur refusée par MySQL soit signalée par une erreur 400 et non 500.
const RELEVE_MEASURES = [
    ['temperature', -999.99, 999.99],
    ['humidity', 0, 100],
    ['pressure', 0.01, 9999.99],
    ['wind_speed', 0, 999.99],
    ['wind_direction', 0, 359]
];

function validateReleve(releve) {
    if (!releve || typeof releve !== 'object' || Array.isArray(releve)) {
        return 'Un objet JSON contenant les données du relevé est obligatoire.';
    }
    const measuredAt = parseDateTime(releve.measured_at);
    if (!measuredAt) {
        return 'measured_at doit être une date valide au format ' + DATE_TIME_FORMAT + '.';
    }
    if (measuredAt < MEASURED_AT_MINIMUM || measuredAt > Date.now() + MEASURED_AT_FUTURE_MARGIN) {
        return 'measured_at doit être compris entre le 1er janvier 2020 et maintenant.';
    }
    for (const [field, minimum, maximum] of RELEVE_MEASURES) {
        const value = releve[field];
        // Une mesure absente ou null signifie que la station ne l'a pas relevée.
        if (value === undefined || value === null) {
            continue;
        }
        if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum || value > maximum) {
            return field + ' doit être null ou un nombre compris entre ' + minimum + ' et ' + maximum + '.';
        }
    }
    if (!Number.isInteger(releve.wind_direction ?? 0)) {
        return 'wind_direction doit être un nombre entier de degrés.';
    }
    if (RELEVE_MEASURES.every(([field]) => releve[field] === undefined || releve[field] === null)) {
        return 'Le relevé doit contenir au moins une mesure.';
    }
    // Sans vent, la direction n'a pas de sens.
    if (releve.wind_speed === 0 && releve.wind_direction !== undefined && releve.wind_direction !== null) {
        return 'wind_direction doit être null lorsque wind_speed vaut 0.';
    }
    return null;
}

// Paramètres de l'historique : période facultative et nombre maximal de relevés retournés.
const HISTORY_LIMIT_DEFAULT = 100;
const HISTORY_LIMIT_MAXIMUM = 1000;

function validateHistoryQuery(query) {
    for (const field of ['from', 'to']) {
        if (query[field] !== undefined && !parseDateTime(query[field])) {
            return field + ' doit être une date valide au format ' + DATE_TIME_FORMAT
                + '. Dans une URL, le signe + s’écrit %2B.';
        }
    }
    if (query.from !== undefined && query.to !== undefined
        && parseDateTime(query.from) > parseDateTime(query.to)) {
        return 'from doit être antérieur ou égal à to.';
    }
    if (query.limit !== undefined
        && !(/^[1-9]\d*$/.test(query.limit) && Number(query.limit) <= HISTORY_LIMIT_MAXIMUM)) {
        return 'limit doit être un entier compris entre 1 et ' + HISTORY_LIMIT_MAXIMUM + '.';
    }
    return null;
}

export {
    isValidId, validateStation, parseDateTime, validateReleve, validateHistoryQuery,
    HISTORY_LIMIT_DEFAULT, HISTORY_LIMIT_MAXIMUM
};
