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

describe('Analytics API', () => {
  test('GET /api/analytics/stats returns dashboard stats', async () => {
    const res = await request(app)
      .get('/api/analytics/stats')
      .set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalClients');
    expect(res.body).toHaveProperty('totalTasks');
    expect(res.body).toHaveProperty('tasksByStatus');
    expect(Array.isArray(res.body.tasksByStatus)).toBe(true);
    expect(res.body).toHaveProperty('recentActivities');
    expect(Array.isArray(res.body.recentActivities)).toBe(true);
  });
});
