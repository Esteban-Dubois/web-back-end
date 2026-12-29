const clientsService = require('../services/clients.service');
const reinitialisationService = require('../services/reinitialisation.service');
const { normaliserEmail } = require('../utils/verifier-saisie');

async function consulterCodeClient(req, res, next) {
  try {
    const emailSaisi = (req.query.email || '').trim();
    if (!emailSaisi) {
      return res.status(400).json({
        erreur: "Le paramètre 'email' est obligatoire."
      });
    }

    const emailNormalise = normaliserEmail(emailSaisi);
    const client = await clientsService.trouverParEmail(emailNormalise);

    if (!client) {
      return res.status(404).json({
        erreur: 'Aucun code actif trouvé pour cet email.'
      });
    }

    const codeActif = await reinitialisationService.trouverCodeActif(client.id);

    if (!codeActif) {
      return res.status(404).json({
        erreur: 'Aucun code actif trouvé pour cet email.'
      });
    }

    return res.status(200).json({
      email: client.email,
      code: codeActif.code,
      expireLe: codeActif.expire_le
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  consulterCodeClient
};