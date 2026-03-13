const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();

const app = express();

app.use(cors({ origin: '*' })); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const { router: authRouter } = require('./routes/auth');
const productsRouter = require('./routes/products');

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use((req, res) => res.status(404).send());

app.use((err, req, res, next) => {
  res.status(500).send();
});

const PORT = process.env.PORT || 3001;
app.listen(PORT);