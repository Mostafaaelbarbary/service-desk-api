const express = require('express');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/roles');
const { asyncHandler } = require('../middleware/errorHandler');
const {
  createTicket,
  getTicket,
  listTickets,
  assignTicket,
  updateStatus,
} = require('../controllers/ticket.controller');

const router = express.Router();

// Every ticket route requires a valid JWT.
router.use(authenticate);

// Any logged-in user (customer, agent, or admin) can create a ticket
// and view tickets - visibility is narrowed inside the controller.
router.post('/', asyncHandler(createTicket));
router.get('/', asyncHandler(listTickets));
router.get('/:id', asyncHandler(getTicket));

// Only agents and admins may assign tickets or change their status.
router.patch('/:id/assign', authorize('agent', 'admin'), asyncHandler(assignTicket));
router.patch('/:id/status', authorize('agent', 'admin'), asyncHandler(updateStatus));

module.exports = router;
