const clientsService = require('../services/clients.service');

async function injecterUtilisateur(req, res, next) {
  try {
    req.utilisateur = null;
    res.locals.utilisateur = null;

    if (req.session && req.session.clientId) {
      const client = await clientsService.trouverParId(req.session.clientId);
      if (client) {
        req.utilisateur = client;
        res.locals.utilisateur = client;
      } else {
        req.session.destroy(() => {});
      }
    }

    return next();
  } catch (err) {
    return next(err);
  }
}

function exigerConnexion(req, res, next) {
  if (!req.utilisateur) {
    req.session.urlRetour = req.originalUrl;
    return res.redirect('/connexion');
  }
  return next();
}

function exigerDeconnexion(req, res, next) {
  if (req.utilisateur) {
    return res.redirect('/espace');
  }
  return next();
}

module.exports = {
  injecterUtilisateur,
  exigerConnexion,
  exigerDeconnexion
};