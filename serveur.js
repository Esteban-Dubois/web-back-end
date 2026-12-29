require('dotenv').config();
const app = require('./app');

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Serveur Cyclo'Fix démarré sur http://localhost:${port}`);
});