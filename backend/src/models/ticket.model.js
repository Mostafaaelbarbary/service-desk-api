const db = require('../config/db');

/**
 * Create a new ticket
 */
async function createTicket({ title, description, priority, customerId }) {
  const result = await db.query(
    `INSERT INTO tickets (title, description, priority, customer_id)
     VALUES ($1, $2, COALESCE($3, 'medium')::ticket_priority, $4)
     RETURNING *`,
    [title, description, priority, customerId]
  );

  return result.rows[0];
}

/**
 * Get ticket by ID
 */
async function findById(id) {
  const result = await db.query(
    `SELECT * FROM tickets WHERE id = $1`,
    [id]
  );

  return result.rows[0];
}

/**
 * Assign ticket to agent
 */
async function assignTicket(id, agentId) {
  const result = await db.query(
    `UPDATE tickets
     SET assigned_to = $1,
         updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [agentId, id]
  );

  return result.rows[0];
}

/**
 * Update ticket status
 */
async function updateStatus(id, status) {
  const result = await db.query(
    `UPDATE tickets
     SET status = $1,
         updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );

  return result.rows[0];
}

/**
 * Search, filter, and paginate tickets
 */
async function findTickets({
  customerId,
  status,
  priority,
  assignedTo,
  unassigned,
  search,
  page = 1,
  pageSize = 20,
}) {
  const conditions = [];
  const values = [];
  let index = 1;

  // Filters
  if (customerId) {
    conditions.push(`t.customer_id = $${index++}`);
    values.push(customerId);
  }

  if (status) {
    conditions.push(`t.status = $${index++}`);
    values.push(status);
  }

  if (priority) {
    conditions.push(`t.priority = $${index++}`);
    values.push(priority);
  }

  if (assignedTo) {
    conditions.push(`t.assigned_to = $${index++}`);
    values.push(assignedTo);
  }

  if (unassigned) {
    conditions.push(`t.assigned_to IS NULL`);
  }

  if (search) {
    conditions.push(
      `(t.title ILIKE $${index} OR t.description ILIKE $${index})`
    );
    values.push(`%${search}%`);
    index++;
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const offset = (page - 1) * pageSize;

  // Main query
  const result = await db.query(
    `SELECT
       t.*,
       customer.name AS customer_name,
       agent.name AS assigned_agent_name
     FROM tickets t
     JOIN users customer ON customer.id = t.customer_id
     LEFT JOIN users agent ON agent.id = t.assigned_to
     ${whereClause}
     ORDER BY t.created_at DESC
     LIMIT $${index++} OFFSET $${index++}`,
    [...values, pageSize, offset]
  );

  // Count query (for pagination)
  const countResult = await db.query(
    `SELECT COUNT(*)::int AS total
     FROM tickets t
     ${whereClause}`,
    values
  );

  return {
    tickets: result.rows,
    total: countResult.rows[0].total,
    page,
    pageSize,
  };
}

/**
 * Dashboard statistics
 */
async function getDashboardStats() {
  const byStatus = await db.query(
    `SELECT status, COUNT(*)::int AS count
     FROM tickets
     GROUP BY status`
  );

  const byPriority = await db.query(
    `SELECT priority, COUNT(*)::int AS count
     FROM tickets
     GROUP BY priority`
  );

  const unassigned = await db.query(
    `SELECT COUNT(*)::int AS count
     FROM tickets
     WHERE assigned_to IS NULL`
  );

  const total = await db.query(
    `SELECT COUNT(*)::int AS count FROM tickets`
  );

  return {
    total: total.rows[0].count,
    unassigned: unassigned.rows[0].count,
    byStatus: byStatus.rows,
    byPriority: byPriority.rows,
  };
}

module.exports = {
  createTicket,
  findById,
  assignTicket,
  updateStatus,
  findTickets,
  getDashboardStats,
};