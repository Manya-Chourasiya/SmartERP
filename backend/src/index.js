const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: '*'
}));
app.use(express.json()); // lets us read JSON from request body
app.use('/api/pdf', require('./routes/pdf'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/ledgers', require('./routes/ledgers'));
app.use('/api/stock-items', require('./routes/stockItems'));
app.use('/api/vouchers', require('./routes/vouchers'));


// Health check
app.get('/', (req, res) => res.json({ message: 'SmartERP API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));