require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const initDB  = require('./initDB');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

app.use((_, res) => res.status(404).send());

const PORT = process.env.PORT || 3001;

initDB()
  .then(() => app.listen(PORT))
  .catch(() => process.exit(1));