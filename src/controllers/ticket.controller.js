const ticketModel = require('../models/ticket.model');

const VALID_STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

async function createTicket(req, res) {
  const { title, description, priority } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: 'title and description are required' });
  }
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `priority must be one of: ${VALID_PRIORITIES.join(', ')}` });
  }

  // Any authenticated user can create a ticket; it is always
  // attached to the logged-in user as the customer.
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

  // Customers may only view their own tickets. Agents/admins can view any.
  if (req.user.role === 'customer' && ticket.customer_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not have access to this ticket' });
  }

  return res.json({ ticket });
}

async function listTickets(req, res) {
  const { status, priority, assignedTo, search, page, pageSize } = req.query;

  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: `priority must be one of: ${VALID_PRIORITIES.join(', ')}` });
  }

  // Customers can only ever list their own tickets, enforced here
  // regardless of what query params they send.
  const customerId = req.user.role === 'customer' ? req.user.id : undefined;

  const result = await ticketModel.findTickets({
    customerId,
    status,
    priority,
    assignedTo: assignedTo ? Number(assignedTo) : undefined,
    search,
    page: page ? Number(page) : 1,
    pageSize: pageSize ? Number(pageSize) : 20,
  });

  return res.json(result);
}

async function assignTicket(req, res) {
  const { agentId } = req.body;
  if (!agentId) {
    return res.status(400).json({ error: 'agentId is required' });
  }

  const ticket = await ticketModel.findById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const updated = await ticketModel.assignTicket(req.params.id, agentId);
  return res.json({ ticket: updated });
}

async function updateStatus(req, res) {
  const { status } = req.body;
  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const ticket = await ticketModel.findById(req.params.id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  // Customers may only close their own resolved tickets or reopen them -
  // simplest safe rule: customers cannot change status at all here;
  // that is enforced at the route level with the authorize() middleware.
  const updated = await ticketModel.updateStatus(req.params.id, status);
  return res.json({ ticket: updated });
}

module.exports = { createTicket, getTicket, listTickets, assignTicket, updateStatus };
