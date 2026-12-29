const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_CHIFFRE = /\d/;
const REGEX_CODE_6_CHIFFRES = /^\d{6}$/;

function normaliserEmail(email) {
  return (email || '').trim().toLowerCase();
}

function verifierMotDePasse(motDePasse, confirmation) {
  const erreurs = [];
  const valeur = motDePasse || '';

  if (valeur.length < 10) {
    erreurs.push('Le mot de passe doit contenir au moins 10 caractères.');
  }
  if (!REGEX_CHIFFRE.test(valeur)) {
    erreurs.push('Le mot de passe doit contenir au moins un chiffre.');
  }
  if (valeur !== (confirmation || '')) {
    erreurs.push('Les deux mots de passe ne correspondent pas.');
  }

  return erreurs;
}

function verifierInscription({ prenom, nom, email, motDePasse, confirmationMotDePasse }) {
  const erreurs = [];

  if (!prenom) {
    erreurs.push('Le prénom est obligatoire.');
  }
  if (!nom) {
    erreurs.push('Le nom est obligatoire.');
  }
  if (!email) {
    erreurs.push("L'adresse email est obligatoire.");
  } else if (!REGEX_EMAIL.test(email)) {
    erreurs.push("L'adresse email n'est pas valide.");
  }

  return erreurs.concat(verifierMotDePasse(motDePasse, confirmationMotDePasse));
}

function verifierChangementMotDePasse({
  motDePasseActuel,
  nouveauMotDePasse,
  confirmationMotDePasse
}) {
  const erreurs = [];

  if (!motDePasseActuel) {
    erreurs.push('Le mot de passe actuel est obligatoire.');
  }

  return erreurs.concat(
    verifierMotDePasse(nouveauMotDePasse, confirmationMotDePasse)
  );
}

function verifierReinitialisation({
  email,
  code,
  nouveauMotDePasse,
  confirmationMotDePasse
}) {
  const erreurs = [];

  if (!email || !REGEX_EMAIL.test(email)) {
    erreurs.push('Veuillez saisir une adresse email valide.');
  }
  if (!REGEX_CODE_6_CHIFFRES.test(code || '')) {
    erreurs.push('Le code doit contenir exactement 6 chiffres.');
  }

  return erreurs.concat(
    verifierMotDePasse(nouveauMotDePasse, confirmationMotDePasse)
  );
}

module.exports = {
  normaliserEmail,
  verifierInscription,
  verifierChangementMotDePasse,
  verifierReinitialisation
};