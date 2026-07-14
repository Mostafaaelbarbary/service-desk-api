const db = require('../config/db');

async function addComment({ ticketId, authorId, body }) {
  const result = await db.query(
    `INSERT INTO comments (ticket_id, author_id, body)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [ticketId, authorId, body]
  );
  return result.rows[0];
}

async function getCommentsForTicket(ticketId) {
  const result = await db.query(
    `SELECT c.id, c.body, c.created_at, u.id AS author_id, u.name AS author_name, u.role AS author_role
     FROM comments c
     JOIN users u ON u.id = c.author_id
     WHERE c.ticket_id = $1
     ORDER BY c.created_at ASC`,
    [ticketId]
  );
  return result.rows;
}

module.exports = { addComment, getCommentsForTicket };
