import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import Dashboard from '../components/Dashboard';

jest.mock('axios');

describe('Dashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders dashboard stats after fetching', async () => {
    const statsData = {
      totalClients: 5,
      totalTasks: 10,
      tasksByStatus: [{ _id: 'pending', count: 3 }, { _id: 'completed', count: 7 }],
      recentActivities: [
        { _id: '1', user: { name: 'Alice' }, action: 'created client', details: 'Client A', timestamp: Date.now() }
      ]
    };
    axios.get.mockResolvedValueOnce({ data: statsData });
    render(<Dashboard />);

    expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Total Clients')).toBeInTheDocument();
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('Total Tasks')).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByText('pending: 3')).toBeInTheDocument();
      expect(screen.getByText('completed: 7')).toBeInTheDocument();
      expect(screen.getByText('created client')).toBeInTheDocument();
      expect(screen.getByText('Client A')).toBeInTheDocument();
    });
  });

  test('shows loading and error states', async () => {
    axios.get.mockRejectedValueOnce(new Error('Failed to fetch'));
    render(<Dashboard />);

    expect(screen.getByText(/Loading statistics/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Failed to load dashboard stats/i)).toBeInTheDocument();
    });
  });
});
