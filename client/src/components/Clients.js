import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', company: '' });
  const [editingClient, setEditingClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchClients();
  }, [searchTerm]);

  const fetchClients = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = searchTerm ? { search: searchTerm } : {};
      const response = await axios.get('http://localhost:5000/api/clients', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editingClient) {
        await axios.put(`http://localhost:5000/api/clients/${editingClient._id}`, newClient, config);
        setEditingClient(null);
      } else {
        await axios.post('http://localhost:5000/api/clients', newClient, config);
      }

      setNewClient({ name: '', email: '', phone: '', company: '' });
      fetchClients();
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setNewClient({ name: client.name, email: client.email, phone: client.phone, company: client.company });
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/clients/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchClients();
    } catch (error) {
      console.error('Error deleting client:', error);
    }
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ padding: '20px' }}>
      <h1>Clients</h1>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '8px', width: '300px', marginRight: '10px' }}
        />
      </div>

      <form onSubmit={handleSubmit} style={{ marginBottom: '20px', padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px' }}>
        <h3>{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px' }}>
          <input
            type="text"
            placeholder="Name"
            value={newClient.name}
            onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
            required
            style={{ padding: '8px' }}
          />
          <input
            type="email"
            placeholder="Email"
            value={newClient.email}
            onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
            required
            style={{ padding: '8px' }}
          />
          <input
            type="tel"
            placeholder="Phone"
            value={newClient.phone}
            onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
            style={{ padding: '8px' }}
          />
          <input
            type="text"
            placeholder="Company"
            value={newClient.company}
            onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
            style={{ padding: '8px' }}
          />
          <div>
            <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', marginRight: '10px' }}>
              {editingClient ? 'Update' : 'Add'} Client
            </button>
            {editingClient && (
              <button type="button" onClick={() => { setEditingClient(null); setNewClient({ name: '', email: '', phone: '', company: '' }); }} style={{ padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px' }}>
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      <div>
        <h3>Client List</h3>
        {clients.length === 0 ? (
          <p>No clients found.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {clients.map(client => (
              <div key={client._id} style={{ padding: '15px', border: '1px solid #dee2e6', borderRadius: '8px', backgroundColor: '#f8f9fa' }}>
                <h4>{client.name}</h4>
                <p>Email: {client.email}</p>
                <p>Phone: {client.phone}</p>
                <p>Company: {client.company}</p>
                <div style={{ marginTop: '10px' }}>
                  <button onClick={() => handleEdit(client)} style={{ padding: '5px 10px', backgroundColor: '#ffc107', color: 'black', border: 'none', borderRadius: '4px', marginRight: '10px' }}>Edit</button>
                  <button onClick={() => handleDelete(client._id)} style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Clients;
