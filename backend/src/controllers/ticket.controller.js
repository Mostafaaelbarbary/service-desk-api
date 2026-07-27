const ticketModel = require('../models/ticket.model');
const userModel = require('../models/user.model');

const VALID_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

async function createTicket(req, res) {
  const { title, description, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({
      error: 'title and description are required',
    });
  }

  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({
      error: `priority must be one of: ${VALID_PRIORITIES.join(', ')}`,
    });
  }

  const ticket = await ticketModel.createTicket({
    title,
    description,
    priority,
    customerId: req.user.id,
  });

  return res.status(201).json({ ticket });
}

async function getTicket(req, res) {
  const ticket = await ticketModel.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  if (
    String(req.user.role || '').toLowerCase().trim() === 'customer' &&
    Number(ticket.customer_id) !== Number(req.user.id)
  ) {
    return res.status(403).json({
      error: 'You do not have access to this ticket',
    });
  }

  if (
    String(req.user.role || '').toLowerCase().trim() === 'agent' &&
    Number(ticket.assigned_to) !== Number(req.user.id)
  ) {
    return res.status(403).json({
      error: 'This ticket is not assigned to you',
    });
  }

  return res.json({ ticket });
}

async function listTickets(req, res) {
  const {
    status,
    priority,
    assignedTo,
    unassigned,
    search,
    page,
    pageSize,
  } = req.query;

  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({
      error: `priority must be one of: ${VALID_PRIORITIES.join(', ')}`,
    });
  }

  let customerId;
  let effectiveAssignedTo;
  let effectiveUnassigned = unassigned === 'true';

  const currentRole = String(req.user.role || '').toLowerCase().trim();

  if (currentRole === 'customer') {
    customerId = req.user.id;
  }

  // Security rule: agents can only list tickets assigned to themselves.
  // Any assignedTo value sent by the frontend is ignored for agents.
  if (currentRole === 'agent') {
    effectiveAssignedTo = Number(req.user.id);
    effectiveUnassigned = false;
  } else if (assignedTo) {
    effectiveAssignedTo = Number(assignedTo);
  }

  const result = await ticketModel.findTickets({
    customerId,
    status,
    priority,
    assignedTo: effectiveAssignedTo,
    unassigned: effectiveUnassigned,
    search,
    page: page ? Number(page) : 1,
    pageSize: pageSize ? Number(pageSize) : 20,
  });

  return res.json(result);
}

async function assignTicket(req, res) {
  const agentId = Number(req.body.agentId);

  if (!Number.isInteger(agentId) || agentId <= 0) {
    return res.status(400).json({
      error: 'A valid agentId is required',
    });
  }

  const ticket = await ticketModel.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const agent = await userModel.findById(agentId);

  if (!agent || agent.role !== 'agent') {
    return res.status(400).json({
      error: 'Selected user is not a support agent',
    });
  }

  await ticketModel.assignTicket(req.params.id, agentId);
  const updatedTicket = await ticketModel.findById(req.params.id);

  return res.json({
    message: `Ticket assigned to ${agent.name}`,
    ticket: updatedTicket,
  });
}

async function updateStatus(req, res) {
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  const ticket = await ticketModel.findById(req.params.id);

  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  if (
    String(req.user.role || '').toLowerCase().trim() === 'agent' &&
    Number(ticket.assigned_to) !== Number(req.user.id)
  ) {
    return res.status(403).json({
      error: 'This ticket is not assigned to you',
    });
  }

  const updated = await ticketModel.updateStatus(req.params.id, status);

  return res.json({ ticket: updated });
}

module.exports = {
  createTicket,
  getTicket,
  listTickets,
  assignTicket,
  updateStatus,
};
