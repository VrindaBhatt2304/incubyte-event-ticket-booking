
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import Home from './Home';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
  },
  errorText: (error) => error.message,
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { _id: 'user-1', name: 'Test User' },
  }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

const events = [
  {
    _id: 'event-1',
    name: 'January Concert',
    venue: 'Mumbai',
    category: 'concert',
    date: '2027-01-15T18:00:00.000Z',
    price: 500,
    seatsAvailable: 20,
  },
  {
    _id: 'event-2',
    name: 'March Conference',
    venue: 'Delhi',
    category: 'conference',
    date: '2027-03-20T18:00:00.000Z',
    price: 1500,
    seatsAvailable: 30,
  },
];

describe('Home event filters', () => {
    
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({
      data: { events },
    });

  });

  
it('filters events using an end date', async () => {
  render(<Home />);

  // Wait for events to load.
  expect(
    await screen.findByText('January Concert')
  ).toBeInTheDocument();

  expect(
    screen.getByText('March Conference')
  ).toBeInTheDocument();

  // Select an end date before the March event.
  fireEvent.change(screen.getByLabelText(/to date/i), {
    target: { value: '2027-02-28' },
  });

  await waitFor(() => {
    expect(
      screen.getByText('January Concert')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('March Conference')
    ).not.toBeInTheDocument();
  });
});


it('filters events using a minimum price', async () => {
  render(<Home />);

  expect(
    await screen.findByText('January Concert')
  ).toBeInTheDocument();

  expect(
    screen.getByText('March Conference')
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/minimum price/i), {
    target: { value: '1000' },
  });

  await waitFor(() => {
    expect(
      screen.queryByText('January Concert')
    ).not.toBeInTheDocument();

    expect(
      screen.getByText('March Conference')
    ).toBeInTheDocument();
  });
});


it('filters events using a maximum price', async () => {
  render(<Home />);

  expect(
    await screen.findByText('January Concert')
  ).toBeInTheDocument();

  expect(
    screen.getByText('March Conference')
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/maximum price/i), {
    target: { value: '1000' },
  });

  await waitFor(() => {
    expect(
      screen.getByText('January Concert')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('March Conference')
    ).not.toBeInTheDocument();
  });
});


it('combines search, category, date and price filters', async () => {
  render(<Home />);

  expect(
    await screen.findByText('January Concert')
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/search events/i), {
    target: { value: 'Delhi' },
  });

  fireEvent.click(screen.getByRole('button', {
    name: /^conference$/i,
  }));

  fireEvent.change(screen.getByLabelText(/from date/i), {
    target: { value: '2027-03-01' },
  });

  fireEvent.change(screen.getByLabelText(/to date/i), {
    target: { value: '2027-03-31' },
  });

  fireEvent.change(screen.getByLabelText(/minimum price/i), {
    target: { value: '1000' },
  });

  fireEvent.change(screen.getByLabelText(/maximum price/i), {
    target: { value: '2000' },
  });

  await waitFor(() => {
    expect(
      screen.getByText('March Conference')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('January Concert')
    ).not.toBeInTheDocument();
  });
});


it('clears all filters and restores the event list', async () => {
  render(<Home />);

  expect(
    await screen.findByText('January Concert')
  ).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/search events/i), {
    target: { value: 'Delhi' },
  });

  expect(
    screen.queryByText('January Concert')
  ).not.toBeInTheDocument();

  fireEvent.click(
    screen.getByRole('button', { name: /clear filters/i })
  );

  await waitFor(() => {
    expect(
      screen.getByText('January Concert')
    ).toBeInTheDocument();

    expect(
      screen.getByText('March Conference')
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/search events/i)
    ).toHaveValue('');
  });
});

it('filters events using a start date', async () => {
  render(<Home />);

  // Wait until the API data has finished rendering.
  expect(
    await screen.findByText('January Concert')
  ).toBeInTheDocument();

  expect(
    screen.getByText('March Conference')
  ).toBeInTheDocument();

  // Change the start-date filter.
  fireEvent.change(screen.getByLabelText(/from date/i), {
    target: { value: '2027-03-01' },
  });

  // Verify the later event remains visible.
  await waitFor(() => {
    expect(
      screen.getByText('March Conference')
    ).toBeInTheDocument();

    expect(
      screen.queryByText('January Concert')
    ).not.toBeInTheDocument();
  });
});

});
