const express = require('express');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roles');
const { asyncHandler } = require('../middleware/errorHandler');
const { getStats } = require('../controllers/dashboard.controller');

const router = express.Router();

router.use(authenticate);
router.get('/stats', authorize('agent', 'admin'), asyncHandler(getStats));

module.exports = router;
