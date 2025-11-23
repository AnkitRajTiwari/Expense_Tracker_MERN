// --- Module Imports ---
// Import necessary modules for the application
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config({ path: './.env' });

const userRoutes = require('./routes/userRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const { protect } = require('./middleware/authMiddleware');

// --- Express App Initialization ---
const app = express();
const port = process.env.PORT || 5000;

// --- Middleware Setup ---
// Enable CORS for cross-origin requests
app.use(cors());
// Parse JSON request bodies
app.use(express.json());

// --- MongoDB Connection ---
const uri = process.env.ATLAS_URI;
mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB database connection established successfully'))
.catch(err => console.error('MongoDB connection error:', err));

app.use('/api', userRoutes);
app.use('/expenses', protect, expenseRoutes);
app.use('/api/categories', protect, categoryRoutes);

// --- Root Route ---
// Basic route to check if the backend is running
app.get('/', (req, res) => {
  res.send('Expense Tracker Backend is running!');
});

// --- Server Start ---
// Start the Express server and listen on the specified port
app.listen(port, () => {
  console.log(`Server is running on port: ${port}`);
});