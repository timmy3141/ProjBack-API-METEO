-- Projet      : API de relevés météo
-- Fichier     : schema.sql
-- Description : Création de la base et des tables MySQL
-- Auteur      : David Vilela

-- Base de données
CREATE DATABASE IF NOT EXISTS api_meteo
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE api_meteo;

-- Suppression des tables
DROP TABLE IF EXISTS releve;
DROP TABLE IF EXISTS station;

-- Table des stations
CREATE TABLE station (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    altitude DECIMAL(7,2) NOT NULL,
    latitude DECIMAL(9,6) NOT NULL,
    longitude DECIMAL(9,6) NOT NULL,
    CONSTRAINT chk_station_latitude CHECK (latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_station_longitude CHECK (longitude BETWEEN -180 AND 180)
) ENGINE=InnoDB;

-- Table des relevés
CREATE TABLE releve (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    station_id INT UNSIGNED NOT NULL,
    measured_at DATETIME NOT NULL,
    temperature DECIMAL(5,2) NULL,
    humidity DECIMAL(5,2) NULL,
    pressure DECIMAL(6,2) NULL,
    wind_speed DECIMAL(5,2) NULL,
    wind_direction SMALLINT UNSIGNED NULL,
    CONSTRAINT fk_releve_station FOREIGN KEY (station_id)
        REFERENCES station(id) ON DELETE RESTRICT ON UPDATE RESTRICT,
    CONSTRAINT uq_releve_station_measured_at UNIQUE (station_id, measured_at),
    CONSTRAINT chk_releve_humidity CHECK (humidity BETWEEN 0 AND 100),
    CONSTRAINT chk_releve_pressure CHECK (pressure > 0),
    CONSTRAINT chk_releve_wind_speed CHECK (wind_speed >= 0),
    CONSTRAINT chk_releve_wind_direction CHECK (wind_direction BETWEEN 0 AND 359),
    CONSTRAINT chk_releve_has_measure CHECK (
        temperature IS NOT NULL OR humidity IS NOT NULL OR pressure IS NOT NULL
        OR wind_speed IS NOT NULL OR wind_direction IS NOT NULL
    )
) ENGINE=InnoDB;
