-- ============================================================
-- Service Desk API - Database Schema
-- ============================================================

-- Roles are restricted to exactly these 3 values at the DB level.
CREATE TYPE user_role AS ENUM ('customer', 'agent', 'admin');

CREATE TABLE IF NOT EXISTS users (
    id             SERIAL PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(150) NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL,
    role           user_role NOT NULL DEFAULT 'customer',
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Ticket status is also restricted at the DB level, so an invalid
-- status can never be saved even if the API layer has a bug.
CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');

CREATE TABLE IF NOT EXISTS tickets (
    id             SERIAL PRIMARY KEY,
    title          VARCHAR(200) NOT NULL,
    description    TEXT NOT NULL,
    status         ticket_status NOT NULL DEFAULT 'open',
    priority       ticket_priority NOT NULL DEFAULT 'medium',

    -- Who created the ticket (a customer, usually).
    customer_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    -- Who it's assigned to (an agent). NULL = unassigned.
    assigned_to    INTEGER REFERENCES users(id) ON DELETE SET NULL,

    created_at     TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS comments (
    id             SERIAL PRIMARY KEY,
    ticket_id      INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    author_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body           TEXT NOT NULL,
    created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes for the columns we will filter/search/sort on most often.
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_priority ON tickets(priority);
CREATE INDEX IF NOT EXISTS idx_tickets_customer ON tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_tickets_assigned ON tickets(assigned_to);
CREATE INDEX IF NOT EXISTS idx_comments_ticket ON comments(ticket_id);
