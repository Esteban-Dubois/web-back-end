const crypto = require('crypto');
const pool = require('../db');

const DUREE_VALIDITE_MINUTES = 15;

function genererCode6Chiffres() {
  return crypto.randomInt(0, 1000000).toString().padStart(6, '0');
}

async function creerCode(clientId) {
  const code = genererCode6Chiffres();

  await pool.query(
    `UPDATE codes_reinitialisation
     SET utilise = TRUE
     WHERE client_id = $1 AND utilise = FALSE`,
    [clientId]
  );

  const resultat = await pool.query(
    `INSERT INTO codes_reinitialisation (client_id, code, expire_le)
     VALUES ($1, $2, NOW() + ($3 || ' minutes')::INTERVAL)
     RETURNING code, expire_le`,
    [clientId, code, DUREE_VALIDITE_MINUTES]
  );

  return resultat.rows[0];
}

async function consommerCode(clientId, code) {
  const resultat = await pool.query(
    `UPDATE codes_reinitialisation
     SET utilise = TRUE
     WHERE client_id = $1
       AND code = $2
       AND utilise = FALSE
       AND expire_le > NOW()
     RETURNING id`,
    [clientId, code]
  );

  return resultat.rowCount > 0;
}

async function trouverCodeActif(clientId) {
  const resultat = await pool.query(
    `SELECT code, expire_le
     FROM codes_reinitialisation
     WHERE client_id = $1
       AND utilise = FALSE
       AND expire_le > NOW()
     ORDER BY cree_le DESC
     LIMIT 1`,
    [clientId]
  );

  return resultat.rows[0] || null;
}

module.exports = {
  creerCode,
  consommerCode,
  trouverCodeActif
};