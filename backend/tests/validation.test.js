import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';

describe('request validation', () => {
  it('rejects malformed registration', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'A',
        email: 'bad',
        password: 'short',
        role: 'admin',
      });

    expect(response.status).toBe(400);
  });

  it('rejects invalid login payload', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bad' });

    expect(response.status).toBe(400);
  });

  it('requires authentication to book tickets', async () => {
    const response = await request(app)
      .post('/api/events/507f1f77bcf86cd799439011/book')
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

  it('requires authentication to create events', async () => {
    const response = await request(app)
      .post('/api/events')
      .send({
        code: 'EVT-500',
        name: 'Test Event',
        venue: 'City Hall',
        category: 'concert',
        date: new Date(Date.now() + 86400000).toISOString(),
        price: 250,
        seatsAvailable: 10,
      });

    expect(response.status).toBe(401);
  });
});
