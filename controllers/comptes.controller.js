const clientsService = require('../services/clients.service');
const {
  verifierInscription,
  normaliserEmail
} = require('../utils/verifier-saisie');
const {
  ouvrirSession,
  fermerSessionCourante,
  extraireRedirectionSure
} = require('../utils/session');

function afficherAccueil(req, res) {
  res.render('accueil', { titre: "Accueil — Cyclo'Fix" });
}

function afficherInscription(req, res) {
  res.render('inscription', {
    titre: "Créer un compte — Cyclo'Fix",
    erreurs: [],
    valeurs: { prenom: '', nom: '', email: '' }
  });
}

async function traiterInscription(req, res, next) {
  try {
    const { prenom, nom, email, motDePasse, confirmationMotDePasse } = req.body;
    const valeurs = {
      prenom: (prenom || '').trim(),
      nom: (nom || '').trim(),
      email: (email || '').trim()
    };

    const erreurs = verifierInscription({
      prenom: valeurs.prenom,
      nom: valeurs.nom,
      email: valeurs.email,
      motDePasse,
      confirmationMotDePasse
    });

    if (erreurs.length > 0) {
      return res.status(400).render('inscription', {
        titre: "Créer un compte — Cyclo'Fix",
        erreurs,
        valeurs
      });
    }

    const emailNormalise = normaliserEmail(valeurs.email);
    const existant = await clientsService.trouverParEmail(emailNormalise);

    if (existant) {
      return res.status(409).render('inscription', {
        titre: "Créer un compte — Cyclo'Fix",
        erreurs: ['Un compte existe déjà avec cet email.'],
        valeurs
      });
    }

    const client = await clientsService.creerClient({
      prenom: valeurs.prenom,
      nom: valeurs.nom,
      email: emailNormalise,
      motDePasse
    });

    await ouvrirSession(req, client.id);
    return res.redirect('/espace');
  } catch (err) {
    return next(err);
  }
}

function afficherConnexion(req, res) {
  let message = null;
  if (req.query.message === 'deconnecte') {
    message = 'Vous êtes déconnecté.';
  } else if (req.query.message === 'mot-de-passe-change') {
    message = 'Mot de passe changé, connectez-vous.';
  }

  res.render('connexion', {
    titre: "Connexion — Cyclo'Fix",
    erreur: null,
    message,
    email: ''
  });
}

async function traiterConnexion(req, res, next) {
  try {
    const emailSaisi = (req.body.email || '').trim();
    const motDePasse = req.body.motDePasse || '';
    const emailNormalise = normaliserEmail(emailSaisi);

    const client = await clientsService.verifierIdentifiants(
      emailNormalise,
      motDePasse
    );

    if (!client) {
      return res.status(401).render('connexion', {
        titre: "Connexion — Cyclo'Fix",
        erreur: 'Email ou mot de passe incorrect.',
        message: null,
        email: emailSaisi
      });
    }

    const redirection = extraireRedirectionSure(req.session.urlRetour) || '/espace';
    await ouvrirSession(req, client.id);
    return res.redirect(redirection);
  } catch (err) {
    return next(err);
  }
}

async function traiterDeconnexion(req, res, next) {
  try {
    await fermerSessionCourante(req, res);
    return res.redirect('/connexion?message=deconnecte');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  afficherAccueil,
  afficherInscription,
  traiterInscription,
  afficherConnexion,
  traiterConnexion,
  traiterDeconnexion
};