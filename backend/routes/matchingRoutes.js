const express = require('express');
const router = express.Router();
const matchingController = require('../controllers/matchingController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/analyze', authMiddleware, matchingController.analyzeMatch);
router.get('/history', authMiddleware, matchingController.getUserMatchHistory);
router.get('/:id', authMiddleware, matchingController.getMatchResultById);

module.exports = router;
