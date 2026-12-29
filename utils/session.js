const pool = require('../db');

function ouvrirSession(req, clientId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((errRegen) => {
      if (errRegen) {
        return reject(errRegen);
      }
      req.session.clientId = clientId;
      req.session.save((errSave) => {
        if (errSave) {
          return reject(errSave);
        }
        return resolve();
      });
    });
  });
}

function fermerSessionCourante(req, res) {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      res.clearCookie('cyclofix.sid');
      if (err) {
        return reject(err);
      }
      return resolve();
    });
  });
}

async function fermerAutresSessions(clientId, sessionIdCourante) {
  await pool.query(
    `DELETE FROM sessions
     WHERE (sess->>'clientId')::INTEGER = $1
       AND sid <> $2`,
    [clientId, sessionIdCourante]
  );
}

async function fermerToutesLesSessions(clientId) {
  await pool.query(
    `DELETE FROM sessions
     WHERE (sess->>'clientId')::INTEGER = $1`,
    [clientId]
  );
}

function extraireRedirectionSure(url) {
  if (typeof url !== 'string') {
    return null;
  }
  if (!url.startsWith('/') || url.startsWith('//')) {
    return null;
  }
  return url;
}

module.exports = {
  ouvrirSession,
  fermerSessionCourante,
  fermerAutresSessions,
  fermerToutesLesSessions,
  extraireRedirectionSure
};