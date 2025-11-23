const axios = require('axios');

async function testSearchFilters() {
  try {
    console.log('Testing search and filter functionality...');

    // Register and login
    const registerRes = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'staff'
    });
    console.log('Registered user');

    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    const token = loginRes.data.token;
    const headers = { Authorization: `Bearer ${token}` };

    // Add multiple clients
    const client1 = await axios.post('http://localhost:5000/api/clients', {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      company: 'ABC Corp'
    }, { headers });
    console.log('Added client1');

    const client2 = await axios.post('http://localhost:5000/api/clients', {
      name: 'Jane Smith',
      email: 'jane@xyz.com',
      phone: '987-654-3210',
      company: 'XYZ Ltd'
    }, { headers });
    console.log('Added client2');

    // Test client search
    console.log('Testing client search...');
    const searchClients = await axios.get('http://localhost:5000/api/clients?search=john', { headers });
    console.log('Search clients by "john":', searchClients.data.length, 'results');

    const searchClientsEmail = await axios.get('http://localhost:5000/api/clients?search=xyz.com', { headers });
    console.log('Search clients by "xyz.com":', searchClientsEmail.data.length, 'results');

    // Add tasks
    const task1 = await axios.post('http://localhost:5000/api/tasks', {
      title: 'Fix bug',
      description: 'Fix the login bug',
      status: 'pending',
      client: client1.data._id
    }, { headers });
    console.log('Added task1');

    const task2 = await axios.post('http://localhost:5000/api/tasks', {
      title: 'Update UI',
      description: 'Update the dashboard UI',
      status: 'in-progress',
      client: client2.data._id
    }, { headers });
    console.log('Added task2');

    // Test task search
    console.log('Testing task search...');
    const searchTasks = await axios.get('http://localhost:5000/api/tasks?search=bug', { headers });
    console.log('Search tasks by "bug":', searchTasks.data.length, 'results');

    const filterTasks = await axios.get('http://localhost:5000/api/tasks?status=in-progress', { headers });
    console.log('Filter tasks by status "in-progress":', filterTasks.data.length, 'results');

    // Add activities (simulate by creating tasks which trigger activities)
    // Activities are created via middleware, so they should exist

    // Test activity search
    console.log('Testing activity search...');
    const activities = await axios.get('http://localhost:5000/api/activities', { headers });
    console.log('Total activities:', activities.data.length);

    const searchActivities = await axios.get('http://localhost:5000/api/activities?search=created', { headers });
    console.log('Search activities by "created":', searchActivities.data.length, 'results');

    const filterActivities = await axios.get('http://localhost:5000/api/activities?action=created task', { headers });
    console.log('Filter activities by action "created task":', filterActivities.data.length, 'results');

    console.log('Search and filter testing completed successfully!');
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}

testSearchFilters();
