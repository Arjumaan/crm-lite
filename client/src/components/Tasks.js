import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', client: '', status: 'pending', dueDate: '' });
  const [editing, setEditing] = useState(null);
  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchTasks();
    fetchClients();
    fetchUsers();
  }, [status, assignedTo, searchTerm]);

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      if (assignedTo) params.append('assignedTo', assignedTo);
      if (searchTerm) params.append('search', searchTerm);
      const res = await axios.get(`http://localhost:5000/api/tasks?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/clients', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    // Assuming an endpoint to get users, or hardcode for simplicity
    setUsers([{ _id: '1', name: 'Admin' }, { _id: '2', name: 'Staff' }]); // Placeholder
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await axios.patch(`http://localhost:5000/api/tasks/${editing}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setEditing(null);
      } else {
        await axios.post('http://localhost:5000/api/tasks', form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      setForm({ title: '', description: '', assignedTo: '', client: '', status: 'pending', dueDate: '' });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (task) => {
    setForm(task);
    setEditing(task._id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>Tasks</h2>
      <div>
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '8px', width: '200px', marginRight: '10px' }}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
          <option value="">All Assigned</option>
          {users.map(user => <option key={user._id} value={user._id}>{user.name}</option>)}
        </select>
      </div>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
          <option value="">Assign to</option>
          {users.map(user => <option key={user._id} value={user._id}>{user.name}</option>)}
        </select>
        <select value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })}>
          <option value="">Select Client</option>
          {clients.map(client => <option key={client._id} value={client._id}>{client.name}</option>)}
        </select>
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        <button type="submit">{editing ? 'Update' : 'Add'} Task</button>
        {editing && <button onClick={() => { setEditing(null); setForm({ title: '', description: '', assignedTo: '', client: '', status: 'pending', dueDate: '' }); }}>Cancel</button>}
      </form>
      <ul>
        {tasks.map(task => (
          <li key={task._id}>
            {task.title} - {task.status}
            <button onClick={() => handleEdit(task)}>Edit</button>
            <button onClick={() => handleDelete(task._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tasks;
