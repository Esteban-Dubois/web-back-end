const path = require('path');
const ejs = require('ejs');
const clientsService = require('../services/clients.service');
const { verifierChangementMotDePasse } = require('../utils/verifier-saisie');
const { fermerAutresSessions } = require('../utils/session');

function afficherEspace(req, res, next) {
  const donnees = {
    titre: "Mon compte — Cyclo'Fix",
    utilisateur: res.locals.utilisateur || req.utilisateur,
    client: req.utilisateur,
    message: req.query.message === 'mot-de-passe-modifie'
      ? 'Votre mot de passe a bien été modifié. Vos autres appareils ont été déconnectés.'
      : null
  };

  res.render('espace', donnees, (err, html) => {
    if (!err) {
      return res.send(html);
    }

    if (err && String(err.message || '').includes('include is not a function')) {
      const fichierVue = path.join(req.app.get('views'), 'espace.ejs');
      return ejs.renderFile(
        fichierVue,
        donnees,
        { root: req.app.get('views'), filename: fichierVue },
        (errEjs, htmlEjs) => {
          if (errEjs) {
            return next(errEjs);
          }
          return res.send(htmlEjs);
        }
      );
    }

    return next(err);
  });
}

function afficherChangementMotDePasse(req, res) {
  res.render('changer-mot-de-passe', {
    titre: "Changer de mot de passe — Cyclo'Fix",
    erreurs: []
  });
}

async function traiterChangementMotDePasse(req, res, next) {
  try {
    const {
      motDePasseActuel,
      nouveauMotDePasse,
      confirmationMotDePasse
    } = req.body;

    const erreurs = verifierChangementMotDePasse({
      motDePasseActuel,
      nouveauMotDePasse,
      confirmationMotDePasse
    });

    if (erreurs.length > 0) {
      return res.status(400).render('changer-mot-de-passe', {
        titre: "Changer de mot de passe — Cyclo'Fix",
        erreurs
      });
    }

    const valide = await clientsService.verifierMotDePasseParId(
      req.utilisateur.id,
      motDePasseActuel
    );

    if (!valide) {
      return res.status(401).render('changer-mot-de-passe', {
        titre: "Changer de mot de passe — Cyclo'Fix",
        erreurs: ['Le mot de passe actuel est incorrect.']
      });
    }

    await clientsService.mettreAJourMotDePasse(
      req.utilisateur.id,
      nouveauMotDePasse
    );
    await fermerAutresSessions(req.utilisateur.id, req.sessionID);

    return res.redirect('/espace?message=mot-de-passe-modifie');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  afficherEspace,
  afficherChangementMotDePasse,
  traiterChangementMotDePasse
};