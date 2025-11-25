import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState({ title: '', description: '', assignedTo: '', client: '', status: 'pending', dueDate: '' });
  const [editing, setEditing] = useState(null);
  const [clients, setClients] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchTasks = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = {
        status: status || undefined,
        assignedTo: assignedTo || undefined,
        search: searchTerm || undefined,
        page,
        limit: 10,
        sortBy,
        sortOrder,
      };
      const res = await axios.get('http://localhost:5000/api/tasks', {
        headers: { Authorization: 'Bearer ' + token },
        params,
      });
      setTasks(res.data.tasks);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError('Failed to load tasks');
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/clients', {
        headers: { Authorization: 'Bearer ' + token },
      });
      setClients(res.data.clients || res.data);
    } catch (err) {
      toast.error('Failed to load clients');
    }
  };

  const fetchUsers = async () => {
    // Placeholder users; replace with API call to get users if available
    setUsers([{ _id: '1', name: 'Admin' }, { _id: '2', name: 'Staff' }]);
  };

  useEffect(() => {
    fetchTasks();
  }, [status, assignedTo, searchTerm, page, sortBy, sortOrder]);

  useEffect(() => {
    fetchClients();
    fetchUsers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: 'Bearer ' + token } };

      if (editing) {
        await axios.patch(`http://localhost:5000/api/tasks/${editing}`, form, config);
        toast.success('Task updated successfully');
        setEditing(null);
      } else {
        await axios.post('http://localhost:5000/api/tasks', form, config);
        toast.success('Task added successfully');
      }

      setForm({ title: '', description: '', assignedTo: '', client: '', status: 'pending', dueDate: '' });
      fetchTasks();
    } catch (err) {
      toast.error('Error saving task');
    }
  };

  const handleEdit = (task) => {
    setForm({
      title: task.title || '',
      description: task.description || '',
      assignedTo: task.assignedTo ? task.assignedTo._id : '',
      client: task.client ? task.client._id : '',
      status: task.status || 'pending',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
    });
    setEditing(task._id);
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: 'Bearer ' + token },
      });
      toast.success('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      toast.error('Error deleting task');
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Tasks</h2>

      <div className="mb-6 flex flex-wrap gap-4">
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => {
            setPage(1);
            setSearchTerm(e.target.value);
          }}
          className="border p-2 rounded w-64"
        />
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="border p-2 rounded"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={assignedTo}
          onChange={(e) => {
            setPage(1);
            setAssignedTo(e.target.value);
          }}
          className="border p-2 rounded"
        >
          <option value="">All Assigned</option>
          {users.map(user => (
            <option key={user._id} value={user._id}>{user.name}</option>
          ))}
        </select>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 p-6 border rounded shadow max-w-lg">
        <h3 className="text-lg font-semibold mb-4">{editing ? 'Edit Task' : 'Add New Task'}</h3>
        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="border p-2 rounded"
          />
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="border p-2 rounded"
          />
          <select
            value={form.assignedTo}
            onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            className="border p-2 rounded"
          >
            <option value="">Assign to</option>
            {users.map(user => (
              <option key={user._id} value={user._id}>{user.name}</option>
            ))}
          </select>
          <select
            value={form.client}
            onChange={(e) => setForm({ ...form, client: e.target.value })}
            className="border p-2 rounded"
          >
            <option value="">Select Client</option>
            {clients.map(client => (
              <option key={client._id} value={client._id}>{client.name}</option>
            ))}
          </select>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="border p-2 rounded"
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="border p-2 rounded"
          />
          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {editing ? 'Update' : 'Add'} Task
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm({ title: '', description: '', assignedTo: '', client: '', status: 'pending', dueDate: '' });
                }}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      <div>
        <h3 className="text-xl font-semibold mb-4">Task List</h3>
        {loading ? (
          <p>Loading tasks...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          <table className="min-w-full bg-white border">
            <thead>
              <tr>
                <th className="cursor-pointer p-2 border-b" onClick={() => handleSort('title')}>
                  Title {sortBy === 'title' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th className="cursor-pointer p-2 border-b" onClick={() => handleSort('status')}>
                  Status {sortBy === 'status' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th className="cursor-pointer p-2 border-b" onClick={() => handleSort('dueDate')}>
                  Due Date {sortBy === 'dueDate' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th className="p-2 border-b">Assigned To</th>
                <th className="p-2 border-b">Client</th>
                <th className="p-2 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task._id} className="hover:bg-gray-100">
                  <td className="p-2 border-b">{task.title}</td>
                  <td className="p-2 border-b">{task.status}</td>
                  <td className="p-2 border-b">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''}</td>
                  <td className="p-2 border-b">{task.assignedTo ? task.assignedTo.name : ''}</td>
                  <td className="p-2 border-b">{task.client ? task.client.name : ''}</td>
                  <td className="p-2 border-b space-x-2">
                    <button
                      onClick={() => handleEdit(task)}
                      className="bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(task._id)}
                      className="bg-red-600 px-3 py-1 text-white rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex gap-2 justify-center">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <span className="px-3 py-1 border rounded">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Tasks;
