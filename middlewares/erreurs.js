const ErreurHttp = require('../utils/erreur-http');

function gerer404(req, res, next) {
  next(new ErreurHttp(404, 'Page introuvable.'));
}

function gererErreurs(err, req, res, next) {
  const statut = err.statut || 500;
  const message = statut >= 500 ? 'Une erreur interne est survenue.' : err.message;

  if (statut >= 500) {
    console.error(err);
  }

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(statut).json({ erreur: message });
  }

  return res.status(statut).render('erreur', {
    titre: `Erreur ${statut} — Cyclo'Fix`,
    statut,
    message
  });
}

module.exports = {
  gerer404,
  gererErreurs
};