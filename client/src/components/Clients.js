import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', company: '' });
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchClients = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const params = {
        search: searchTerm || undefined,
        page,
        limit: 10,
        sortBy,
        sortOrder,
      };
      const response = await axios.get('http://localhost:5000/api/clients', {
        headers: { Authorization: 'Bearer ' + token },
        params,
      });
      setClients(response.data.clients);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      setError('Failed to load clients');
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [searchTerm, page, sortBy, sortOrder]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: 'Bearer ' + token } };

      if (editingClient) {
        await axios.patch('http://localhost:5000/api/clients/' + editingClient._id, newClient, config);
        toast.success('Client updated successfully');
        setEditingClient(null);
      } else {
        await axios.post('http://localhost:5000/api/clients', newClient, config);
        toast.success('Client added successfully');
      }

      setNewClient({ name: '', email: '', phone: '', company: '' });
      fetchClients();
    } catch (error) {
      toast.error('Error saving client');
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setNewClient({ name: client.name, email: client.email, phone: client.phone, company: client.company });
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete('http://localhost:5000/api/clients/' + id, {
        headers: { Authorization: 'Bearer ' + token },
      });
      toast.success('Client deleted successfully');
      fetchClients();
    } catch (error) {
      toast.error('Error deleting client');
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
      <h1 className="text-2xl font-bold mb-4">Clients</h1>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => {
            setPage(1);
            setSearchTerm(e.target.value);
          }}
          className="border p-2 rounded w-72"
        />
      </div>

      <form onSubmit={handleSubmit} className="mb-6 p-6 border rounded shadow max-w-md">
        <h3 className="text-lg font-semibold mb-4">{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Name"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            required
            className="border p-2 rounded"
          />
          <input
            type="email"
            placeholder="Email"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            required
            className="border p-2 rounded"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={newClient.phone}
            onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
            className="border p-2 rounded"
          />
          <input
            type="text"
            placeholder="Company"
            value={newClient.company}
            onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
            className="border p-2 rounded"
          />
          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {editingClient ? 'Update' : 'Add'} Client
            </button>
            {editingClient && (
              <button
                type="button"
                onClick={() => {
                  setEditingClient(null);
                  setNewClient({ name: '', email: '', phone: '', company: '' });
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
        <h3 className="text-xl font-semibold mb-4">Client List</h3>
        {loading ? (
          <p>Loading clients...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : clients.length === 0 ? (
          <p>No clients found.</p>
        ) : (
          <table className="min-w-full bg-white border">
            <thead>
              <tr>
                <th
                  className="cursor-pointer p-2 border-b"
                  onClick={() => handleSort('name')}
                >
                  Name {sortBy === 'name' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th
                  className="cursor-pointer p-2 border-b"
                  onClick={() => handleSort('email')}
                >
                  Email {sortBy === 'email' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th
                  className="cursor-pointer p-2 border-b"
                  onClick={() => handleSort('company')}
                >
                  Company {sortBy === 'company' && (sortOrder === 'asc' ? '▲' : '▼')}
                </th>
                <th className="p-2 border-b">Phone</th>
                <th className="p-2 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client._id} className="hover:bg-gray-100">
                  <td className="p-2 border-b">{client.name}</td>
                  <td className="p-2 border-b">{client.email}</td>
                  <td className="p-2 border-b">{client.company}</td>
                  <td className="p-2 border-b">{client.phone}</td>
                  <td className="p-2 border-b space-x-2">
                    <button
                      onClick={() => handleEdit(client)}
                      className="bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(client._id)}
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

export default Clients;
