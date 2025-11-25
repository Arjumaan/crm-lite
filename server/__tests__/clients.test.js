const request = require('supertest');
const app = require('../server'); // Assuming server.js exports the express app
const mongoose = require('mongoose');
const Client = require('../models/Client');
const User = require('../models/User');

let token;
let userId;

beforeAll(async () => {
  // Connect to in-memory db or test db
  // Create a test user and get auth token
  const user = new User({ name: 'Test User', email: 'test@example.com', password: 'test1234' });
  await user.save();
  userId = user._id.toString();

  // login to get JWT token - assuming /api/auth/login exists
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'test@example.com', password: 'test1234' });
  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.connection.close();
});

describe('Clients API', () => {
  beforeEach(async () => {
    await Client.deleteMany({});
    await Client.insertMany([
      { name: 'Alice', email: 'alice@example.com', company: 'Acme Corp', createdBy: userId },
      { name: 'Bob', email: 'bob@example.com', company: 'Beta LLC', createdBy: userId },
      { name: 'Charlie', email: 'charlie@example.com', company: 'Acme Corp', createdBy: userId },
    ]);
  });

  test('GET /api/clients supports pagination and filtering', async () => {
    const res = await request(app)
      .get('/api/clients')
      .set('Authorization', 'Bearer ' + token)
      .query({ page: 1, limit: 2, search: 'Acme', sortBy: 'name', sortOrder: 'asc' });
    expect(res.status).toBe(200);
    expect(res.body.clients.length).toBeLessThanOrEqual(2);
    expect(res.body.totalResults).toBeGreaterThan(0);
    expect(res.body.clients[0].company).toContain('Acme');
  });

  test('POST /api/clients creates a new client', async () => {
    const res = await request(app)
      .post('/api/clients')
      .set('Authorization', 'Bearer ' + token)
      .send({ name: 'David', email: 'david@example.com', company: 'Delta Ltd' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('David');
  });

  test('PATCH /api/clients/:id updates a client', async () => {
    const client = await Client.findOne({ name: 'Alice' });
    const res = await request(app)
      .patch('/api/clients/' + client._id)
      .set('Authorization', 'Bearer ' + token)
      .send({ phone: '1234567890' });
    expect(res.status).toBe(200);
    expect(res.body.phone).toBe('1234567890');
  });

  test('DELETE /api/clients/:id deletes a client', async () => {
    const client = await Client.findOne({ name: 'Bob' });
    const res = await request(app)
      .delete('/api/clients/' + client._id)
      .set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
    const deleted = await Client.findById(client._id);
    expect(deleted).toBeNull();
  });
});
