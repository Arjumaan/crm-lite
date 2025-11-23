import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({ clients: 0, tasks: 0, activities: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [clientsRes, tasksRes, activitiesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/clients', config),
        axios.get('http://localhost:5000/api/tasks', config),
        axios.get('http://localhost:5000/api/activities', config)
      ]);

      setStats({
        clients: clientsRes.data.length,
        tasks: tasksRes.data.length,
        activities: activitiesRes.data.length
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px', backgroundColor: '#f8f9fa', textAlign: 'center' }}>
          <h3>Total Clients</h3>
          <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#007bff' }}>{stats.clients}</p>
        </div>
        <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px', backgroundColor: '#f8f9fa', textAlign: 'center' }}>
          <h3>Total Tasks</h3>
          <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#28a745' }}>{stats.tasks}</p>
        </div>
        <div style={{ padding: '20px', border: '1px solid #dee2e6', borderRadius: '8px', backgroundColor: '#f8f9fa', textAlign: 'center' }}>
          <h3>Total Activities</h3>
          <p style={{ fontSize: '2em', fontWeight: 'bold', color: '#ffc107' }}>{stats.activities}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
