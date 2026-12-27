CREATE DATABASE IF NOT EXISTS gestion_dechets CHARACTER SET utf8mb4;
USE gestion_dechets;

CREATE TABLE utilisateurs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,          -- haché avec bcrypt
  role ENUM('citoyen','gestionnaire','responsable') NOT NULL DEFAULT 'citoyen',
  token_fcm VARCHAR(255)                       -- pour les notifications
);

CREATE TABLE categories_dechets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(80) NOT NULL UNIQUE,
  consigne_tri TEXT
);

CREATE TABLE signalements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  citoyen_id INT NOT NULL,
  categorie_id INT,
  description TEXT,
  photo VARCHAR(255),
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  statut ENUM('en_attente','en_cours','traite','rejete') NOT NULL DEFAULT 'en_attente',
  date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (citoyen_id) REFERENCES utilisateurs(id),
  FOREIGN KEY (categorie_id) REFERENCES categories_dechets(id)
);

CREATE TABLE interventions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  signalement_id INT NOT NULL,
  gestionnaire_id INT NOT NULL,
  equipe VARCHAR(100),
  date_prevue DATETIME,
  date_fin DATETIME,
  commentaire TEXT,
  FOREIGN KEY (signalement_id) REFERENCES signalements(id),
  FOREIGN KEY (gestionnaire_id) REFERENCES utilisateurs(id)
);

CREATE TABLE points_collecte (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  adresse VARCHAR(255),
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL
);

CREATE TABLE point_categories (
  point_id INT NOT NULL,
  categorie_id INT NOT NULL,
  PRIMARY KEY (point_id, categorie_id),
  FOREIGN KEY (point_id) REFERENCES points_collecte(id),
  FOREIGN KEY (categorie_id) REFERENCES categories_dechets(id)
);

CREATE TABLE collectes (                       -- calendrier de collecte
  id INT AUTO_INCREMENT PRIMARY KEY,
  point_id INT NOT NULL,
  categorie_id INT NOT NULL,
  date_collecte DATETIME NOT NULL,
  statut ENUM('planifiee','effectuee','annulee') NOT NULL DEFAULT 'planifiee',
  FOREIGN KEY (point_id) REFERENCES points_collecte(id),
  FOREIGN KEY (categorie_id) REFERENCES categories_dechets(id)
);

CREATE TABLE campagnes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(150) NOT NULL,
  description TEXT,
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL
);

CREATE TABLE participations (
  citoyen_id INT NOT NULL,
  campagne_id INT NOT NULL,
  date_inscription DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (citoyen_id, campagne_id),
  FOREIGN KEY (citoyen_id) REFERENCES utilisateurs(id),
  FOREIGN KEY (campagne_id) REFERENCES campagnes(id)
);

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  lu BOOLEAN NOT NULL DEFAULT FALSE,
  date_envoi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id)
);

CREATE TABLE indicateurs (                     -- objectifs et suivi des ODD
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(150) NOT NULL,
  numero_odd TINYINT NOT NULL,                 -- ex. 11 ou 12
  unite VARCHAR(30),
  valeur_cible DECIMAL(10,2)
);

CREATE TABLE mesures (
  id INT AUTO_INCREMENT PRIMARY KEY,
  indicateur_id INT NOT NULL,
  valeur DECIMAL(10,2) NOT NULL,
  date_mesure DATE NOT NULL,
  FOREIGN KEY (indicateur_id) REFERENCES indicateurs(id)
);
