const request = require('supertest');
const mongoose = require('mongoose');

describe('API Edge Cases and Error Handling', () => {
  beforeAll(async () => {
    // Allow some time for mongo connection setup if needed
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test('Unauthorized access returns 401', async () => {
    const res = await request('http://localhost:5000').get('/api/clients');
    expect(res.status).toBe(401);
  });

  test('Invalid client creation returns 401', async () => {
    const res = await request('http://localhost:5000')
      .post('/api/clients')
      .send({ bogus: 'data' });
    expect(res.status).toBe(401);
  });

  test('Invalid task id returns 400 or 404', async () => {
    const res = await request('http://localhost:5000').get('/api/tasks/invalid-id');
    expect([400, 404]).toContain(res.status);
  });

  test('Non-existent route returns 404', async () => {
    const res = await request('http://localhost:5000').get('/api/nonexistent');
    expect(res.status).toBe(404);
  });
});
