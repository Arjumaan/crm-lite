import React, { useState, useEffect } from 'react';
import axios from '../utils/axiosClient';
import toast from 'react-hot-toast';
import Table from './Table';
import Pagination from './Pagination';
import LoadingSpinner from './LoadingSpinner';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', company: '' });
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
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
      const params = {
        search: debouncedSearchTerm || undefined,
        page,
        limit: 10,
        sortBy,
        sortOrder,
      };
      const response = await axios.get('/clients', { params });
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
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(1);
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    fetchClients();
  }, [debouncedSearchTerm, page, sortBy, sortOrder]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await axios.patch('/clients/' + editingClient._id, newClient);
        toast.success('Client updated successfully');
        setEditingClient(null);
      } else {
        await axios.post('/clients', newClient);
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
      await axios.delete('/clients/' + id);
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

  const headers = [
    { label: 'Name', field: 'name', sortable: true },
    { label: 'Email', field: 'email', sortable: true },
    { label: 'Company', field: 'company', sortable: true },
    { label: 'Phone', field: 'phone', sortable: false },
  ];

  const rows = clients.map((client) => ({
    _id: client._id,
    name: client.name,
    email: client.email,
    company: client.company,
    phone: client.phone,
    actions: [
      {
        label: 'Edit',
        onClick: () => handleEdit(client),
        className: 'bg-yellow-400 px-3 py-1 rounded hover:bg-yellow-500',
      },
      {
        label: 'Delete',
        onClick: () => handleDelete(client._id),
        className: 'bg-red-600 px-3 py-1 text-white rounded hover:bg-red-700',
      },
    ],
  }));

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6">Clients</h1>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border p-3 rounded w-80 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
      </div>

      <form onSubmit={handleSubmit} className="mb-6 p-6 border rounded-lg shadow bg-white max-w-lg">
        <h3 className="text-xl font-semibold mb-5">{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
        <div className="flex flex-col gap-5">
          <input
            type="text"
            placeholder="Name"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            required
            className="border p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <input
            type="email"
            placeholder="Email"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            required
            className="border p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={newClient.phone}
            onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
            className="border p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <input
            type="text"
            placeholder="Company"
            value={newClient.company}
            onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
            className="border p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
          />
          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded shadow hover:bg-blue-700 disabled:opacity-50 transition"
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
                className="bg-gray-600 text-white px-6 py-3 rounded shadow hover:bg-gray-700 transition"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      <div>
        <h3 className="text-2xl font-semibold mb-5">Client List</h3>
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p className="text-red-600 text-center">{error}</p>
        ) : (
          <>
            <Table
              headers={headers}
              rows={rows}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={handleSort}
              rowKey="_id"
              className="shadow rounded-lg overflow-hidden border border-gray-200"
            />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default Clients;
