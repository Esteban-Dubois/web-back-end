const bcrypt = require('bcryptjs');
const pool = require('../db');

const COUT_BCRYPT = 10;
const HASH_FACTICE = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8b3bB5M3n9P6e1W8j5v8j5v8j5v8j5';

async function trouverParId(id) {
  const resultat = await pool.query(
    `SELECT id, prenom, nom, email, cree_le
     FROM clients
     WHERE id = $1`,
    [id]
  );
  return resultat.rows[0] || null;
}

async function trouverParEmail(emailNormalise) {
  const resultat = await pool.query(
    `SELECT id, prenom, nom, email, cree_le
     FROM clients
     WHERE LOWER(email) = LOWER($1)`,
    [emailNormalise]
  );
  return resultat.rows[0] || null;
}

async function creerClient({ prenom, nom, email, motDePasse }) {
  const motDePasseHash = await bcrypt.hash(motDePasse, COUT_BCRYPT);
  const resultat = await pool.query(
    `INSERT INTO clients (prenom, nom, email, mot_de_passe_hash)
     VALUES ($1, $2, LOWER($3), $4)
     RETURNING id, prenom, nom, email, cree_le`,
    [prenom, nom, email, motDePasseHash]
  );
  return resultat.rows[0];
}

async function verifierIdentifiants(emailNormalise, motDePasse) {
  const resultat = await pool.query(
    `SELECT id, prenom, nom, email, mot_de_passe_hash, cree_le
     FROM clients
     WHERE LOWER(email) = LOWER($1)`,
    [emailNormalise]
  );

  const client = resultat.rows[0];
  const hashAComparer = client ? client.mot_de_passe_hash : HASH_FACTICE;
  const correspond = await bcrypt.compare(motDePasse, hashAComparer);

  if (!client || !correspond) {
    return null;
  }

  return {
    id: client.id,
    prenom: client.prenom,
    nom: client.nom,
    email: client.email,
    cree_le: client.cree_le
  };
}

async function verifierMotDePasseParId(id, motDePasse) {
  const resultat = await pool.query(
    `SELECT mot_de_passe_hash
     FROM clients
     WHERE id = $1`,
    [id]
  );

  const client = resultat.rows[0];
  if (!client) {
    return false;
  }

  return bcrypt.compare(motDePasse, client.mot_de_passe_hash);
}

async function mettreAJourMotDePasse(id, nouveauMotDePasse) {
  const motDePasseHash = await bcrypt.hash(nouveauMotDePasse, COUT_BCRYPT);
  await pool.query(
    `UPDATE clients
     SET mot_de_passe_hash = $1
     WHERE id = $2`,
    [motDePasseHash, id]
  );
}

module.exports = {
  trouverParId,
  trouverParEmail,
  creerClient,
  verifierIdentifiants,
  verifierMotDePasseParId,
  mettreAJourMotDePasse
};