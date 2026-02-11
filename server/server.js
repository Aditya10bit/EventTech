const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());

// CORS configuration for production
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? [process.env.FRONTEND_URL, 'https://eventtech-frontend.onrender.com']
    : 'http://localhost:5173',
  credentials: true
};
app.use(cors(corsOptions));

app.use(helmet());
app.use(morgan('dev')); // Logger

// Routes
const authRoutes = require('./routes/authRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const itemRoutes = require('./routes/itemRoutes');
const orderRoutes = require('./routes/orderRoutes');
const guestRoutes = require('./routes/guestRoutes');
const membershipRoutes = require('./routes/membershipRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/vendors', vendorRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/memberships', membershipRoutes);

app.get('/', (req, res) => {
  res.send('API is running...');
});

// Database Connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Start Server
const PORT = process.env.PORT || 5000;

// Only connect to DB if URI is present (to avoid crashes during setup)
if (process.env.MONGO_URI) {
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
} else {
  console.log('MONGO_URI not found in .env. Server not started to prevent errors.');
  // For setup verification, we can start it anyway without DB
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} (No DB Connection)`);
  });
}
