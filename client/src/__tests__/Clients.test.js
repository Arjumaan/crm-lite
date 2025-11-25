import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import Clients from '../components/Clients';

jest.mock('axios');

describe('Clients Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders clients list after fetching', async () => {
    const clientsData = [
      { _id: '1', name: 'Alice', email: 'alice@example.com', phone: '123', company: 'Acme' },
      { _id: '2', name: 'Bob', email: 'bob@example.com', phone: '456', company: 'Beta' },
    ];
    axios.get.mockResolvedValueOnce({ data: clientsData });

    render(<Clients />);

    expect(screen.getByText(/Clients/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Alice')).toBeInTheDocument();
      expect(screen.getByText('Bob')).toBeInTheDocument();
    });
  });

  test('shows error message on fetch failure', async () => {
    axios.get.mockRejectedValueOnce(new Error('Fetch error'));

    render(<Clients />);

    await waitFor(() => {
      expect(screen.queryByText(/No clients found/i)).toBeInTheDocument();
    });
  });

  test('can add a new client', async () => {
    axios.get.mockResolvedValueOnce({ data: [] });
    axios.post.mockResolvedValueOnce({
      data: { _id: '3', name: 'Charlie', email: 'charlie@example.com', phone: '789', company: 'Gamma' }
    });
    axios.get.mockResolvedValueOnce({ data: [{ _id: '3', name: 'Charlie', email: 'charlie@example.com', phone: '789', company: 'Gamma' }] });

    render(<Clients />);
    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Charlie' } });
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'charlie@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Phone'), { target: { value: '789' } });
    fireEvent.change(screen.getByPlaceholderText('Company'), { target: { value: 'Gamma' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Client/i }));

    await waitFor(() => {
      expect(screen.getByText('Charlie')).toBeInTheDocument();
    });
  });
});
