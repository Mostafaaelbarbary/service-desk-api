const ticketModel = require('../models/ticket.model');
const commentModel = require('../models/comment.model');

async function addComment(req, res) {
  const { body } = req.body;
  if (!body || !body.trim()) {
    return res.status(400).json({ error: 'Comment body is required' });
  }

  const ticket = await ticketModel.findById(req.params.ticketId);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  // Customers can only comment on their own tickets.
  if (req.user.role === 'customer' && ticket.customer_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not have access to this ticket' });
  }

  const comment = await commentModel.addComment({
    ticketId: req.params.ticketId,
    authorId: req.user.id,
    body,
  });

  return res.status(201).json({ comment });
}

async function listComments(req, res) {
  const ticket = await ticketModel.findById(req.params.ticketId);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  if (req.user.role === 'customer' && ticket.customer_id !== req.user.id) {
    return res.status(403).json({ error: 'You do not have access to this ticket' });
  }

  const comments = await commentModel.getCommentsForTicket(req.params.ticketId);
  return res.json({ comments });
}

module.exports = { addComment, listComments };
