-- Projet Backend - API de relevés météo
-- Création de la base et des tables MySQL.
-- Prérequis : MySQL 8.0.16 ou plus récent (contraintes CHECK appliquées).
-- Attention : ce script supprime les tables existantes et toutes leurs données.

CREATE DATABASE IF NOT EXISTS api_meteo
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE api_meteo;

-- Suppression dans l'ordre inverse des dépendances (releve référence station).
DROP TABLE IF EXISTS releve;
DROP TABLE IF EXISTS station;

CREATE TABLE station (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    altitude DECIMAL(7,2) NOT NULL, -- Altitude en mètres
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL,
    CONSTRAINT chk_station_latitude CHECK (latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_station_longitude CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

-- Les mesures sont facultatives (NULL) : une station n'a pas forcément tous les capteurs.
-- Une contrainte CHECK est respectée quand la valeur est NULL.
CREATE TABLE releve (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    station_id INT UNSIGNED NOT NULL,
    measured_at DATETIME NOT NULL, -- Date et heure de la mesure, toujours en UTC
    temperature DECIMAL(5,2) NULL, -- Température en degrés Celsius
    humidity DECIMAL(5,2) NULL, -- Humidité relative en pourcentage
    pressure DECIMAL(6,2) NULL, -- Pression mesurée à la station (non ramenée au niveau de la mer), en hPa
    wind_speed DECIMAL(5,2) NULL, -- Vitesse du vent en km/h
    wind_direction SMALLINT UNSIGNED NULL, -- Direction du vent en degrés (0 = nord, 90 = est)
    CONSTRAINT fk_releve_station FOREIGN KEY (station_id)
        REFERENCES station(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    -- Une station ne peut avoir qu'un relevé par instant : évite les doublons lors d'un renvoi.
    -- L'index créé sert aussi à la clé étrangère et aux recherches d'historique par période.
    CONSTRAINT uq_releve_station_measured_at UNIQUE (station_id, measured_at),
    CONSTRAINT chk_releve_humidity CHECK (humidity BETWEEN 0 AND 100),
    CONSTRAINT chk_releve_pressure CHECK (pressure > 0),
    CONSTRAINT chk_releve_wind_speed CHECK (wind_speed >= 0),
    CONSTRAINT chk_releve_wind_direction CHECK (wind_direction BETWEEN 0 AND 359),
    -- Un relevé doit contenir au moins une mesure.
    CONSTRAINT chk_releve_has_measure CHECK (
        temperature IS NOT NULL OR humidity IS NOT NULL OR pressure IS NOT NULL
        OR wind_speed IS NOT NULL OR wind_direction IS NOT NULL
    )
) ENGINE=InnoDB;
