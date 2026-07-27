const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

async function registerAndLogin(role, email) {
  const res = await request(app).post('/api/auth/register').send({
    name: `${role} user`,
    email,
    password: 'password123',
    role,
  });
  return { token: res.body.token, id: res.body.user.id };
}

let customer;
let agent;
let admin;

beforeEach(async () => {
  await db.query('TRUNCATE TABLE comments, tickets, users RESTART IDENTITY CASCADE');
  customer = await registerAndLogin('customer', 'customer@example.com');
  agent = await registerAndLogin('agent', 'agent@example.com');
  admin = await registerAndLogin('admin', 'admin@example.com');
});

afterAll(async () => {
  await db.pool.end();
});

describe('Ticket creation and access control', () => {
  it('rejects requests with no token', async () => {
    const res = await request(app).get('/api/tickets');
    expect(res.statusCode).toBe(401);
  });

  it('lets a customer create a ticket', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Login broken', description: 'Cannot log in', priority: 'high' });

    expect(res.statusCode).toBe(201);
    expect(res.body.ticket.customer_id).toBe(customer.id);
    expect(res.body.ticket.status).toBe('open');
  });

  it('defaults priority to medium when omitted', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Invoice issue', description: 'PDF is blank' });

    expect(res.statusCode).toBe(201);
    expect(res.body.ticket.priority).toBe('medium');
  });

  it('only lets the owning customer see their own tickets', async () => {
    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const otherCustomer = await registerAndLogin('customer', 'other@example.com');
    const res = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${otherCustomer.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.tickets).toHaveLength(0);
  });

  it('blocks a customer from assigning a ticket', async () => {
    const created = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.ticket.id}/assign`)
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ agentId: agent.id });

    expect(res.statusCode).toBe(403);
  });

  it('lets an agent assign and update ticket status', async () => {
    const created = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const ticketId = created.body.ticket.id;

    const assignRes = await request(app)
      .patch(`/api/tickets/${ticketId}/assign`)
      .set('Authorization', `Bearer ${agent.token}`)
      .send({ agentId: agent.id });
    expect(assignRes.statusCode).toBe(200);
    expect(assignRes.body.ticket.assigned_to).toBe(agent.id);

    const statusRes = await request(app)
      .patch(`/api/tickets/${ticketId}/status`)
      .set('Authorization', `Bearer ${agent.token}`)
      .send({ status: 'resolved' });
    expect(statusRes.statusCode).toBe(200);
    expect(statusRes.body.ticket.status).toBe('resolved');
  });

  it('rejects an invalid status value', async () => {
    const created = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.ticket.id}/status`)
      .set('Authorization', `Bearer ${agent.token}`)
      .send({ status: 'not_a_real_status' });

    expect(res.statusCode).toBe(400);
  });
});

describe('Search and filter', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Cannot login to portal', description: 'auth issue', priority: 'high' });

    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Invoice PDF broken', description: 'billing issue', priority: 'low' });
  });

  it('filters by search keyword', async () => {
    const res = await request(app)
      .get('/api/tickets?search=invoice')
      .set('Authorization', `Bearer ${agent.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.tickets).toHaveLength(1);
    expect(res.body.tickets[0].title).toMatch(/Invoice/i);
  });

  it('filters by priority', async () => {
    const res = await request(app)
      .get('/api/tickets?priority=high')
      .set('Authorization', `Bearer ${agent.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.tickets).toHaveLength(1);
    expect(res.body.tickets[0].priority).toBe('high');
  });
});

describe('Comments', () => {
  it('lets a customer and agent comment on the same ticket', async () => {
    const created = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const ticketId = created.body.ticket.id;

    const c1 = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${agent.token}`)
      .send({ body: 'Looking into it' });
    expect(c1.statusCode).toBe(201);

    const c2 = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ body: 'Thanks!' });
    expect(c2.statusCode).toBe(201);

    const list = await request(app)
      .get(`/api/tickets/${ticketId}/comments`)
      .set('Authorization', `Bearer ${agent.token}`);
    expect(list.statusCode).toBe(200);
    expect(list.body.comments).toHaveLength(2);
  });

  it('blocks another customer from commenting on someone else\'s ticket', async () => {
    const created = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const otherCustomer = await registerAndLogin('customer', 'intruder@example.com');
    const res = await request(app)
      .post(`/api/tickets/${created.body.ticket.id}/comments`)
      .set('Authorization', `Bearer ${otherCustomer.token}`)
      .send({ body: 'not my ticket' });

    expect(res.statusCode).toBe(403);
  });
});

describe('Dashboard stats', () => {
  it('blocks customers from viewing stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${customer.token}`);
    expect(res.statusCode).toBe(403);
  });

  it('lets an admin view stats', async () => {
    await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${customer.token}`)
      .send({ title: 'Ticket A', description: 'desc' });

    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${admin.token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.total).toBe(1);
  });
});
