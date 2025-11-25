import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalClients: 0,
    totalTasks: 0,
    tasksByStatus: [],
    recentActivities: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/analytics/stats', {
        headers: { Authorization: 'Bearer ' + token },
      });
      setStats(res.data);
    } catch (err) {
      setError('Failed to load dashboard stats');
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      {loading ? (
        <p>Loading statistics...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 border rounded shadow text-center bg-blue-50">
            <h3 className="text-lg font-semibold mb-2">Total Clients</h3>
            <p className="text-4xl font-bold text-blue-600">{stats.totalClients}</p>
          </div>
          <div className="p-6 border rounded shadow text-center bg-green-50">
            <h3 className="text-lg font-semibold mb-2">Total Tasks</h3>
            <p className="text-4xl font-bold text-green-600">{stats.totalTasks}</p>
            <div className="mt-4 space-y-1">
              {stats.tasksByStatus.map((item) => (
                <p key={item._id} className="text-sm">
                  {item._id}: {item.count}
                </p>
              ))}
            </div>
          </div>
          <div className="p-6 border rounded shadow text-center bg-yellow-50">
            <h3 className="text-lg font-semibold mb-2">Recent Activities</h3>
            <ul className="text-left max-h-48 overflow-y-auto text-sm">
              {stats.recentActivities.map((activity) => (
                <li key={activity._id} className="mb-1">
                  <strong>{activity.user?.name || 'Unknown'}</strong> - {activity.action} - {activity.details} <br />
                  <span className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
