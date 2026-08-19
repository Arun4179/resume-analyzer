const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const jobRoutes = require('./routes/jobRoutes');
const matchingRoutes = require('./routes/matchingRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Body Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static Uploads Folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Resume & Job Matching API Backend',
    timestamp: new Date().toISOString()
  });
});

// Mounting API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/matching', matchingRoutes);

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start Express HTTP Server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(`[Express Backend] Listening on http://localhost:${PORT}`);
  console.log(`[Express Backend] Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`===================================================`);
});
