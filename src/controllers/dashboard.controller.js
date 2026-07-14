const ticketModel = require('../models/ticket.model');

async function getStats(req, res) {
  const stats = await ticketModel.getDashboardStats();
  return res.json(stats);
}

module.exports = { getStats };
