const request = require('supertest');
const app = require('../server'); // Assuming server.js exports the express app
const mongoose = require('mongoose');
const User = require('../models/User');

let token;

beforeAll(async () => {
  // Create test user and get auth token
  const user = new User({ name: 'Test User', email: 'test@example.com', password: 'test1234' });
  await user.save();

  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'test@example.com', password: 'test1234' });
  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.connection.close();
});

describe('Exports API', () => {
  test('GET /api/exports/clients returns CSV content', async () => {
    const res = await request(app)
      .get('/api/exports/clients')
      .set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text).toContain('name,email,phone,company,createdAt');
  });

  test('GET /api/exports/tasks returns CSV content', async () => {
    const res = await request(app)
      .get('/api/exports/tasks')
      .set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text).toContain('title,description,status,dueDate,client,assignedTo,createdAt');
  });
});
