const crypto = require('crypto');

function verifierCleComptoir(req, res, next) {
  const cleAttendue = process.env.CLE_COMPTOIR;
  if (!cleAttendue) {
    return res.status(500).json({
      erreur: 'La clé du comptoir est absente de la configuration du serveur.'
    });
  }

  const cleFournie = req.get('x-cle-comptoir') || '';
  const tamponAttendu = Buffer.from(cleAttendue, 'utf8');
  const tamponFourni = Buffer.from(cleFournie, 'utf8');

  if (
    tamponFourni.length !== tamponAttendu.length ||
    !crypto.timingSafeEqual(tamponFourni, tamponAttendu)
  ) {
    return res.status(401).json({
      erreur: 'Clé du comptoir manquante ou invalide.'
    });
  }

  return next();
}

module.exports = verifierCleComptoir;