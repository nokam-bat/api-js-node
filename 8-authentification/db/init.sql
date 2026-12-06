-- voir l'original dans 4-connexion-base-de-donnee/db/init.sql

USE app_activities;

-- Crée la table des utilisateurs pour l'authentification
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);