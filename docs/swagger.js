const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: "Cyclo'Fix — API & Routes Espace Client",
    version: '1.0.0',
    description:
      "Documentation des routes de l'espace client Cyclo'Fix et de l'outil comptoir réservé à Karim."
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Serveur local'
    }
  ],
  components: {
    securitySchemes: {
      CleComptoir: {
        type: 'apiKey',
        in: 'header',
        name: 'x-cle-comptoir',
        description: 'Clé secrète du comptoir configurée dans CLE_COMPTOIR (.env)'
      }
    }
  },
  paths: {
    '/api/comptoir/code-reinitialisation': {
      get: {
        tags: ['Comptoir (Karim)'],
        summary: 'Consulter le code de réinitialisation actif d’un client',
        description:
          "Permet à Karim de récupérer le code à 6 chiffres et son heure d'expiration pour un client au téléphone.",
        security: [{ CleComptoir: [] }],
        parameters: [
          {
            name: 'email',
            in: 'query',
            required: true,
            schema: { type: 'string', format: 'email' },
            description: 'Adresse email du client'
          }
        ],
        responses: {
          200: {
            description: 'Code actif trouvé',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    email: { type: 'string', example: 'alice.dupont@exemple.fr' },
                    code: { type: 'string', example: '482910' },
                    expireLe: { type: 'string', format: 'date-time' }
                  }
                }
              }
            }
          },
          400: {
            description: 'Paramètre email manquant'
          },
          401: {
            description: 'Clé du comptoir manquante ou invalide'
          },
          404: {
            description: 'Aucun code actif trouvé pour cet email'
          }
        }
      }
    },
    '/inscription': {
      post: {
        tags: ['Comptes clients'],
        summary: 'Créer un compte client',
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                required: ['prenom', 'nom', 'email', 'motDePasse', 'confirmationMotDePasse'],
                properties: {
                  prenom: { type: 'string' },
                  nom: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  motDePasse: { type: 'string', minLength: 10 },
                  confirmationMotDePasse: { type: 'string', minLength: 10 }
                }
              }
            }
          }
        },
        responses: {
          302: { description: 'Compte créé, session ouverte et redirection vers /espace' },
          400: { description: 'Erreurs de validation du formulaire' },
          409: { description: 'Un compte existe déjà avec cet email' }
        }
      }
    },
    '/connexion': {
      post: {
        tags: ['Comptes clients'],
        summary: 'Se connecter à un compte client',
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                required: ['email', 'motDePasse'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  motDePasse: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          302: { description: 'Connexion réussie et redirection vers /espace ou la page demandée' },
          401: { description: 'Email ou mot de passe incorrect' }
        }
      }
    },
    '/deconnexion': {
      post: {
        tags: ['Comptes clients'],
        summary: 'Se déconnecter et détruire la session courante',
        responses: {
          302: { description: 'Session détruite et redirection vers /connexion' }
        }
      }
    },
    '/espace/mot-de-passe': {
      post: {
        tags: ['Espace client'],
        summary: 'Changer son mot de passe (utilisateur connecté)',
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                required: ['motDePasseActuel', 'nouveauMotDePasse', 'confirmationMotDePasse'],
                properties: {
                  motDePasseActuel: { type: 'string' },
                  nouveauMotDePasse: { type: 'string', minLength: 10 },
                  confirmationMotDePasse: { type: 'string', minLength: 10 }
                }
              }
            }
          }
        },
        responses: {
          302: { description: 'Mot de passe modifié, autres sessions fermées, redirection vers /espace' },
          400: { description: 'Erreurs de validation' },
          401: { description: 'Mot de passe actuel incorrect ou utilisateur non connecté' }
        }
      }
    },
    '/mot-de-passe-oublie': {
      post: {
        tags: ['Mot de passe oublié'],
        summary: 'Demander un code de réinitialisation à 6 chiffres',
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: {
                  email: { type: 'string', format: 'email' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Message générique affiché quelle que soit l’existence du compte' },
          400: { description: 'Email manquant' }
        }
      }
    },
    '/reinitialiser-mot-de-passe': {
      post: {
        tags: ['Mot de passe oublié'],
        summary: 'Réinitialiser le mot de passe avec un code à 6 chiffres',
        requestBody: {
          required: true,
          content: {
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                required: ['email', 'code', 'nouveauMotDePasse', 'confirmationMotDePasse'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  code: { type: 'string', example: '482910' },
                  nouveauMotDePasse: { type: 'string', minLength: 10 },
                  confirmationMotDePasse: { type: 'string', minLength: 10 }
                }
              }
            }
          }
        },
        responses: {
          302: { description: 'Mot de passe changé, toutes les sessions fermées, redirection vers /connexion' },
          400: { description: 'Formulaire invalide ou code invalide/expiré' }
        }
      }
    }
  }
};

module.exports = swaggerDocument;