-- Crée la base de données si elle n'existe pas encore
CREATE DATABASE IF NOT EXISTS app_activities
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Sélectionne la base de données
USE app_activities;

-- Supprime la table si elle existe déjà pour relancer le script proprement
DROP TABLE IF EXISTS activities;

-- Crée la table des activités du CPNV
CREATE TABLE activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  duration INT NOT NULL
);

-- Insère les activités initiales pour 2026
INSERT INTO activities (name, start_date, duration) VALUES
  ('Atelier Git & GitHub pour projets collaboratifs', '2026-02-18', 180),
  ('Introduction aux API REST avec Node.js et Express', '2026-04-10', 240),
  ('Journée portes ouvertes du CPNV', '2026-11-28', 480),
  ('Hackathon sécurité et administration système', '2026-12-11', 360);