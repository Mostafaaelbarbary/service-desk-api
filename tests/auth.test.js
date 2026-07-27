const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

// Clean slate before this test file's suite runs, and after it finishes.
beforeEach(async () => {
  await db.query('TRUNCATE TABLE comments, tickets, users RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await db.pool.end();
});

describe('POST /api/auth/register', () => {
  it('registers a new customer and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'password123',
      role: 'customer',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.user.email).toBe('alice@example.com');
    expect(res.body.user.role).toBe('customer');
    expect(res.body.user.password_hash).toBeUndefined();
    expect(typeof res.body.token).toBe('string');
  });

  it('rejects registration with a missing password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'No Password',
      email: 'nopass@example.com',
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects an invalid role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad Role',
      email: 'badrole@example.com',
      password: 'password123',
      role: 'superuser',
    });
    expect(res.statusCode).toBe(400);
  });

  it('rejects a duplicate email', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'First',
      email: 'dupe@example.com',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Second',
      email: 'dupe@example.com',
      password: 'password123',
    });

    expect(res.statusCode).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Customer',
      email: 'alice@example.com',
      password: 'password123',
      role: 'customer',
    });
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'password123',
    });
    expect(res.statusCode).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('rejects an incorrect password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'wrongpassword',
    });
    expect(res.statusCode).toBe(401);
  });

  it('rejects an unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'password123',
    });
    expect(res.statusCode).toBe(401);
  });
});
