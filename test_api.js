const axios = require('axios');

async function testAPI() {
  try {
    console.log('Testing CRM Lite API...');

    // Register a new user
    console.log('1. Registering user...');
    const registerRes = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'staff'
    });
    console.log('Register success:', registerRes.data);

    // Login
    console.log('2. Logging in...');
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    console.log('Login success:', loginRes.data);
    const token = loginRes.data.token;

    // Test protected routes
    console.log('3. Testing protected routes...');

    // Get clients
    const clientsRes = await axios.get('http://localhost:5000/api/clients', {
      headers: { Authorization: token }
    });
    console.log('Clients:', clientsRes.data);

    // Add a client
    const addClientRes = await axios.post('http://localhost:5000/api/clients', {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      company: 'ABC Corp'
    }, {
      headers: { Authorization: token }
    });
    console.log('Add client:', addClientRes.data);

    // Get tasks
    const tasksRes = await axios.get('http://localhost:5000/api/tasks', {
      headers: { Authorization: token }
    });
    console.log('Tasks:', tasksRes.data);

    // Add a task
    const addTaskRes = await axios.post('http://localhost:5000/api/tasks', {
      title: 'Test Task',
      description: 'This is a test task',
      status: 'pending',
      clientId: addClientRes.data._id
    }, {
      headers: { Authorization: token }
    });
    console.log('Add task:', addTaskRes.data);

    // Get activities
    const activitiesRes = await axios.get('http://localhost:5000/api/activities', {
      headers: { Authorization: token }
    });
    console.log('Activities:', activitiesRes.data);

    console.log('API testing completed successfully!');
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}

testAPI();
