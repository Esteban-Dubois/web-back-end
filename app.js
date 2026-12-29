const path = require('path');
const express = require('express');
const session = require('express-session');
const connectPgSimple = require('connect-pg-simple');
const swaggerUi = require('swagger-ui-express');

const pool = require('./db');
const swaggerDocument = require('./docs/swagger');
const journal = require('./middlewares/journal');
const { injecterUtilisateur } = require('./middlewares/auth');
const { gerer404, gererErreurs } = require('./middlewares/erreurs');

const comptesRoutes = require('./routes/comptes.routes');
const espaceRoutes = require('./routes/espace.routes');
const comptoirRoutes = require('./routes/comptoir.routes');

const app = express();
const PgSession = connectPgSimple(session);
const DUREE_SESSION_MS = 2 * 60 * 60 * 1000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(journal);

app.use(
  session({
    store: new PgSession({
      pool,
      tableName: 'sessions',
      createTableIfMissing: false
    }),
    name: 'cyclofix.sid',
    secret: process.env.SESSION_SECRET || 'secret-de-developpement-a-changer',
    resave: false,
    saveUninitialized: false,
    rolling: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: DUREE_SESSION_MS
    }
  })
);

app.use(injecterUtilisateur);

app.use((req, res, next) => {
  if (Object.prototype.hasOwnProperty.call(res.locals, 'include')) {
    delete res.locals.include;
  }
  next();
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/', comptesRoutes);
app.use('/espace', espaceRoutes);
app.use('/api/comptoir', comptoirRoutes);

app.use(gerer404);
app.use(gererErreurs);

module.exports = app;