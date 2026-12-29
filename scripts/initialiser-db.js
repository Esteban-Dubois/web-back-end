require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('../db');

const COMPTES_EXEMPLE = [
  {
    prenom: 'Alice',
    nom: 'Dupont',
    email: 'alice.dupont@exemple.fr',
    motDePasse: 'VeloBelfort2026'
  },
  {
    prenom: 'Marc',
    nom: 'Moreau',
    email: 'marc.moreau@exemple.fr',
    motDePasse: 'ChaineGraisse99'
  }
];

async function initialiser() {
  try {
    const cheminSchema = path.join(__dirname, '..', 'db', 'schema.sql');
    const schemaSql = fs.readFileSync(cheminSchema, 'utf8');
    await pool.query(schemaSql);

    for (const compte of COMPTES_EXEMPLE) {
      const hash = await bcrypt.hash(compte.motDePasse, 10);
      await pool.query(
        `INSERT INTO clients (prenom, nom, email, mot_de_passe_hash)
         VALUES ($1, $2, LOWER($3), $4)
         ON CONFLICT (email) DO NOTHING`,
        [compte.prenom, compte.nom, compte.email, hash]
      );
    }

    console.log('Base de données initialisée avec succès.');
  } catch (err) {
    console.error("Erreur lors de l'initialisation de la base :", err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initialiser();