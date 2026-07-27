const db = require('../config/db');

async function createTicket({ title, description, priority, customerId }) {
  const result = await db.query(
    `INSERT INTO tickets (title, description, priority, customer_id)
     VALUES ($1, $2, COALESCE($3, 'medium')::ticket_priority, $4)
     RETURNING *`,
    [title, description, priority, customerId]
  );
  return result.rows[0];
}

async function findById(id) {
  const result = await db.query('SELECT * FROM tickets WHERE id = $1', [id]);
  return result.rows[0];
}

async function assignTicket(id, agentId) {
  const result = await db.query(
    `UPDATE tickets
     SET assigned_to = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [agentId, id]
  );
  return result.rows[0];
}

async function updateStatus(id, status) {
  const result = await db.query(
    `UPDATE tickets
     SET status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );
  return result.rows[0];
}

/**
 * Search and filter tickets.
 * - customerId: if set, restricts results to that customer's own tickets
 *   (used so a "customer" role can never see other customers' tickets).
 * - status / priority / assignedTo: optional exact-match filters.
 * - search: optional case-insensitive partial match on title/description.
 * - page / pageSize: simple pagination.
 *
 * Built as a dynamic query with parameterized values ($1, $2, ...) so
 * user input is never concatenated directly into the SQL string —
 * this is what prevents SQL injection.
 */
async function findTickets({ customerId, status, priority, assignedTo, search, page = 1, pageSize = 20 }) {
  const conditions = [];
  const values = [];
  let i = 1;

  if (customerId) {
    conditions.push(`customer_id = $${i++}`);
    values.push(customerId);
  }
  if (status) {
    conditions.push(`status = $${i++}`);
    values.push(status);
  }
  if (priority) {
    conditions.push(`priority = $${i++}`);
    values.push(priority);
  }
  if (assignedTo) {
    conditions.push(`assigned_to = $${i++}`);
    values.push(assignedTo);
  }
  if (search) {
    conditions.push(`(title ILIKE $${i} OR description ILIKE $${i})`);
    values.push(`%${search}%`);
    i++;
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * pageSize;

  values.push(pageSize, offset);
  const limitPlaceholder = `$${i++}`;
  const offsetPlaceholder = `$${i++}`;

  const result = await db.query(
    `SELECT * FROM tickets
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT ${limitPlaceholder} OFFSET ${offsetPlaceholder}`,
    values
  );

  const countResult = await db.query(
    `SELECT COUNT(*)::int AS total FROM tickets ${whereClause}`,
    values.slice(0, values.length - 2) // same filters, without limit/offset
  );

  return { tickets: result.rows, total: countResult.rows[0].total, page, pageSize };
}

async function getDashboardStats() {
  const byStatus = await db.query(
    `SELECT status, COUNT(*)::int AS count FROM tickets GROUP BY status`
  );
  const byPriority = await db.query(
    `SELECT priority, COUNT(*)::int AS count FROM tickets GROUP BY priority`
  );
  const unassigned = await db.query(
    `SELECT COUNT(*)::int AS count FROM tickets WHERE assigned_to IS NULL`
  );
  const total = await db.query(`SELECT COUNT(*)::int AS count FROM tickets`);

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
