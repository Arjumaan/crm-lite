const request = require('supertest');
const app = require('../server'); // Assuming server.js exports the express app
const mongoose = require('mongoose');
const Task = require('../models/Task');
const User = require('../models/User');
const Client = require('../models/Client');

let token;
let userId;
let clientId;

beforeAll(async () => {
  // Create test user and get auth token
  const user = new User({ name: 'Test User', email: 'test@example.com', password: 'test1234' });
  await user.save();
  userId = user._id.toString();

  const client = new Client({ name: 'Test Client', email: 'client@example.com', createdBy: userId });
  await client.save();
  clientId = client._id.toString();

  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'test@example.com', password: 'test1234' });
  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.connection.close();
});

describe('Tasks API', () => {
  beforeEach(async () => {
    await Task.deleteMany({});
    await Task.insertMany([
      { title: 'Task 1', status: 'pending', createdBy: userId, client: clientId, assignedTo: userId },
      { title: 'Task 2', status: 'completed', createdBy: userId, client: clientId, assignedTo: userId },
      { title: 'Task 3', status: 'in-progress', createdBy: userId, client: clientId, assignedTo: userId },
    ]);
  });

  test('GET /api/tasks supports pagination, filtering and sorting', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', 'Bearer ' + token)
      .query({ page: 1, limit: 2, status: 'pending', sortBy: 'title', sortOrder: 'asc' });
    expect(res.status).toBe(200);
    expect(res.body.tasks.length).toBeLessThanOrEqual(2);
    expect(res.body.totalResults).toBeGreaterThan(0);
    expect(res.body.tasks[0].status).toBe('pending');
  });

  test('POST /api/tasks creates a new task', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', 'Bearer ' + token)
      .send({ title: 'New Task', status: 'pending', client: clientId, assignedTo: userId });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('New Task');
  });

  test('PATCH /api/tasks/:id updates a task', async () => {
    const task = await Task.findOne({ title: 'Task 1' });
    const res = await request(app)
      .patch('/api/tasks/' + task._id)
      .set('Authorization', 'Bearer ' + token)
      .send({ status: 'completed' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('completed');
  });

  test('DELETE /api/tasks/:id deletes a task', async () => {
    const task = await Task.findOne({ title: 'Task 2' });
    const res = await request(app)
      .delete('/api/tasks/' + task._id)
      .set('Authorization', 'Bearer ' + token);
    expect(res.status).toBe(200);
    const deleted = await Task.findById(task._id);
    expect(deleted).toBeNull();
  });
});
