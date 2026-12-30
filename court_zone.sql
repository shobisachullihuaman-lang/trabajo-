CREATE DATABASE IF NOT EXISTS court_zone;
USE court_zone;

-- Tabla de Equipos
CREATE TABLE IF NOT EXISTS teams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    city VARCHAR(100) NOT NULL,
    wins INT DEFAULT 0,
    losses INT DEFAULT 0,
    icon VARCHAR(10) DEFAULT '🏀'
);

-- Tabla de Jugadores
CREATE TABLE IF NOT EXISTS players (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    team_id INT NOT NULL,
    position VARCHAR(50) NOT NULL,
    number INT NOT NULL,
    FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Tabla de Partidos
CREATE TABLE IF NOT EXISTS matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    match_date VARCHAR(20) NOT NULL,
    home_team_id INT NOT NULL,
    away_team_id INT NOT NULL,
    match_time VARCHAR(10) NOT NULL,
    home_score INT NULL,
    away_score INT NULL,
    FOREIGN KEY (home_team_id) REFERENCES teams(id) ON DELETE CASCADE,
    FOREIGN KEY (away_team_id) REFERENCES teams(id) ON DELETE CASCADE
);

-- Datos iniciales
INSERT INTO teams (name, city, wins, losses, icon) VALUES
('Halcones', 'Abancay', 8, 2, '🦅'),
('Titanes', 'Cusco', 7, 3, '⚡'),
('Leones', 'Andahuaylas', 6, 4, '🦁'),
('Toros', 'Chalhuanca', 5, 5, '🐂');

INSERT INTO players (name, team_id, position, number) VALUES
('Carlos Mendoza', 1, 'Base', 7),
('Luis Quispe', 1, 'Alero', 11),
('Andrés Rojas', 2, 'Pívot', 15),
('Marco Salas', 2, 'Base', 4),
('Diego Huamán', 3, 'Alero', 9),
('Javier Torres', 3, 'Pívot', 12),
('Pedro Cárdenas', 4, 'Base', 6),
('Miguel Soto', 4, 'Alero', 10);

INSERT INTO matches (match_date, home_team_id, away_team_id, match_time, home_score, away_score) VALUES
('29 DIC 2026', 1, 2, '18:00', NULL, NULL),
('30 DIC 2026', 3, 4, '19:30', NULL, NULL),
('03 ENE 2027', 2, 3, '17:00', NULL, NULL);