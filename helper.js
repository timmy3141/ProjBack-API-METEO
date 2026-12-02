// Projet Backend - API météo
// Validation des identifiants et des données des stations.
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

export { isValidId, validateStation };
