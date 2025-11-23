import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ActivityLog = () => {
  const [activities, setActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('');

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem('token');
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (filterAction) params.action = filterAction;
      const response = await axios.get('http://localhost:5000/api/activities', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setActivities(response.data);
    } catch (error) {
      console.error('Error fetching activities:', error);
    }
  };

  const filteredActivities = activities.filter(activity => {
    const matchesSearch = activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.action.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterAction === '' || activity.action === filterAction;
    return matchesSearch && matchesFilter;
  });

  const uniqueActions = [...new Set(activities.map(activity => activity.action))];

  return (
    <div style={{ padding: '20px' }}>
      <h1>Activity Log</h1>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Search activities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '8px', width: '300px' }}
        />
        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          style={{ padding: '8px' }}
        >
          <option value="">All Actions</option>
          {uniqueActions.map(action => (
            <option key={action} value={action}>{action}</option>
          ))}
        </select>
      </div>

      <div>
        {activities.length === 0 ? (
          <p>No activities found.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {activities.map(activity => (
              <div key={activity._id} style={{ padding: '15px', border: '1px solid #dee2e6', borderRadius: '8px', backgroundColor: '#f8f9fa' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{activity.action}</strong>
                    <p>{activity.description}</p>
                  </div>
                  <small style={{ color: '#6c757d' }}>{new Date(activity.timestamp).toLocaleString()}</small>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;
