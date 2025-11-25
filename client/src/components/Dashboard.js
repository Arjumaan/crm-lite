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
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-extrabold mb-8">Dashboard</h1>
      {loading ? (
        <p className="text-center text-lg text-gray-600">Loading statistics...</p>
      ) : error ? (
        <p className="text-red-600 text-center text-lg">{error}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="p-6 rounded-lg shadow-lg bg-white text-center border border-gray-200 transition transform hover:scale-105 duration-300">
            <h3 className="text-lg font-semibold mb-4 text-blue-700">Total Clients</h3>
            <p className="text-5xl font-extrabold text-blue-600">{stats.totalClients}</p>
          </div>
          <div className="p-6 rounded-lg shadow-lg bg-white text-center border border-gray-200 transition transform hover:scale-105 duration-300">
            <h3 className="text-lg font-semibold mb-4 text-green-700">Total Tasks</h3>
            <p className="text-5xl font-extrabold text-green-600">{stats.totalTasks}</p>
            <div className="mt-6 space-y-2 text-left max-h-48 overflow-y-auto text-sm text-gray-700">
              {stats.tasksByStatus.map((item) => (
                <p key={item._id}>
                  <span className="font-semibold">{item._id}</span>: {item.count}
                </p>
              ))}
            </div>
          </div>
          <div className="p-6 rounded-lg shadow-lg bg-white text-left border border-gray-200 transition transform hover:scale-105 duration-300">
            <h3 className="text-lg font-semibold mb-4 text-yellow-700">Recent Activities</h3>
            <ul className="max-h-48 overflow-y-auto text-sm text-gray-600 space-y-1">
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
