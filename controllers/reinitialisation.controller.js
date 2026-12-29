const clientsService = require('../services/clients.service');
const reinitialisationService = require('../services/reinitialisation.service');
const {
  normaliserEmail,
  verifierReinitialisation
} = require('../utils/verifier-saisie');
const { fermerToutesLesSessions } = require('../utils/session');

const MESSAGE_DEMANDE_ENVOYEE =
  'Si un compte existe avec cet email, un code a été créé. Appelez-nous au 03 84 00 00 00.';

function afficherDemandeCode(req, res) {
  res.render('mot-de-passe-oublie', {
    titre: "Mot de passe oublié — Cyclo'Fix",
    message: null,
    erreur: null,
    email: ''
  });
}

async function traiterDemandeCode(req, res, next) {
  try {
    const emailSaisi = (req.body.email || '').trim();
    const emailNormalise = normaliserEmail(emailSaisi);

    if (!emailNormalise) {
      return res.status(400).render('mot-de-passe-oublie', {
        titre: "Mot de passe oublié — Cyclo'Fix",
        message: null,
        erreur: 'Veuillez saisir votre adresse email.',
        email: ''
      });
    }

    const client = await clientsService.trouverParEmail(emailNormalise);
    if (client) {
      await reinitialisationService.creerCode(client.id);
    }

    return res.render('mot-de-passe-oublie', {
      titre: "Mot de passe oublié — Cyclo'Fix",
      message: MESSAGE_DEMANDE_ENVOYEE,
      erreur: null,
      email: emailSaisi
    });
  } catch (err) {
    return next(err);
  }
}

function afficherReinitialisation(req, res) {
  res.render('reinitialiser-mot-de-passe', {
    titre: "Réinitialiser le mot de passe — Cyclo'Fix",
    erreurs: [],
    email: (req.query.email || '').trim()
  });
}

async function traiterReinitialisation(req, res, next) {
  try {
    const emailSaisi = (req.body.email || '').trim();
    const code = (req.body.code || '').trim();
    const { nouveauMotDePasse, confirmationMotDePasse } = req.body;

    const erreurs = verifierReinitialisation({
      email: emailSaisi,
      code,
      nouveauMotDePasse,
      confirmationMotDePasse
    });

    if (erreurs.length > 0) {
      return res.status(400).render('reinitialiser-mot-de-passe', {
        titre: "Réinitialiser le mot de passe — Cyclo'Fix",
        erreurs,
        email: emailSaisi
      });
    }

    const emailNormalise = normaliserEmail(emailSaisi);
    const client = await clientsService.trouverParEmail(emailNormalise);

    if (!client) {
      return res.status(400).render('reinitialiser-mot-de-passe', {
        titre: "Réinitialiser le mot de passe — Cyclo'Fix",
        erreurs: ['Code invalide ou expiré.'],
        email: emailSaisi
      });
    }

    const codeValide = await reinitialisationService.consommerCode(
      client.id,
      code
    );

    if (!codeValide) {
      return res.status(400).render('reinitialiser-mot-de-passe', {
        titre: "Réinitialiser le mot de passe — Cyclo'Fix",
        erreurs: ['Code invalide ou expiré.'],
        email: emailSaisi
      });
    }

    await clientsService.mettreAJourMotDePasse(client.id, nouveauMotDePasse);
    await fermerToutesLesSessions(client.id);

    return res.redirect('/connexion?message=mot-de-passe-change');
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  afficherDemandeCode,
  traiterDemandeCode,
  afficherReinitialisation,
  traiterReinitialisation
};