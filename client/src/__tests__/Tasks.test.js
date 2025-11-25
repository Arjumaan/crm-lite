import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import Tasks from '../components/Tasks';

jest.mock('axios');

describe('Tasks Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders tasks list after fetching', async () => {
    const tasksData = [
      { _id: '1', title: 'Task One', status: 'pending', description: 'Desc 1' },
      { _id: '2', title: 'Task Two', status: 'completed', description: 'Desc 2' },
    ];
    axios.get.mockResolvedValueOnce({ data: tasksData });
    axios.get.mockResolvedValueOnce({ data: [] }); // clients fetch
    render(<Tasks />);

    expect(screen.getByText(/Tasks/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Task One')).toBeInTheDocument();
      expect(screen.getByText('Task Two')).toBeInTheDocument();
    });
  });

  test('shows error message on fetch failure', async () => {
    axios.get.mockRejectedValueOnce(new Error('Fetch error'));
    axios.get.mockResolvedValueOnce({ data: [] }); // clients fetch

    render(<Tasks />);

    await waitFor(() => {
      expect(screen.queryByText(/No tasks found/i)).toBeInTheDocument();
    });
  });

  test('can add a new task', async () => {
    axios.get.mockResolvedValueOnce({ data: [] }); // initial tasks fetch
    axios.get.mockResolvedValueOnce({ data: [] }); // clients fetch
    axios.post.mockResolvedValueOnce({
      data: { _id: '3', title: 'New Task', status: 'pending' }
    });
    axios.get.mockResolvedValueOnce({ data: [{ _id: '3', title: 'New Task', status: 'pending' }] });
    axios.get.mockResolvedValueOnce({ data: [] }); // clients fetch for form

    render(<Tasks />);

    fireEvent.change(screen.getByPlaceholderText('Title'), { target: { value: 'New Task' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Task/i }));

    await waitFor(() => {
      expect(screen.getByText('New Task')).toBeInTheDocument();
    });
  });
});
