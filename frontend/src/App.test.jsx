
import {
  render,
  screen,
  waitFor,
  cleanup,
} from '@testing-library/react';

import {
  beforeEach,
  afterEach,
  describe,
  it,
  expect,
  vi,
} from 'vitest';

import App from './App';
import api from './services/api';

vi.mock('./services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  errorText: () => 'Error',
}));

const regularUser = {
  _id: 'user-1',
  name: 'Regular User',
  email: 'user@example.com',
  role: 'user',
};

const adminUser = {
  _id: 'admin-1',
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'admin',
};

function mockApiForUser(user = null) {
  api.get.mockImplementation((url) => {
    if (url === '/auth/me') {
      if (!user) {
        return Promise.reject(new Error('Unauthorized'));
      }

      return Promise.resolve({
        data: { user },
      });
    }

    if (url === '/bookings/me') {
      return Promise.resolve({
        data: { bookings: [] },
      });
    }

    if (url === '/events') {
      return Promise.resolve({
        data: { events: [] },
      });
    }

    return Promise.reject(
      new Error(`Unexpected API request: ${url}`)
    );
  });
}

function visit(path) {
  window.history.pushState({}, '', path);
  render(<App />);
}

describe('App and protected routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    window.history.pushState({}, '', '/');

    mockApiForUser();
  });

  afterEach(() => {
    cleanup();
  });

  // TEST 1: Public event discovery
  it('renders the event discovery heading', async () => {
    visit('/');

    expect(
      await screen.findByRole('heading', {
        name: /explore upcoming events/i,
      })
    ).toBeInTheDocument();
  });

  // TEST 2: Guest login link
  it('offers login to guests', async () => {
    visit('/');

    expect(
      await screen.findByRole('link', {
        name: /log in/i,
      })
    ).toBeInTheDocument();
  });

  // TEST 3 and 4: Guest access restrictions
  it.each(['/bookings', '/admin'])(
    'redirects guests from %s to login',
    async (path) => {
      visit(path);

      expect(
        await screen.findByRole('heading', {
          name: /Welcome back/i,
        })
      ).toBeInTheDocument();

      expect(window.location.pathname).toBe('/login');
    }
  );

  // TEST 5: Regular user cannot access admin
  it('redirects regular users away from the admin dashboard', async () => {
    localStorage.setItem('ticket_token', 'user-token');

    mockApiForUser(regularUser);

    visit('/admin');

    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
    });

    expect(
      screen.queryByRole('heading', {
        name: /Admin Dashboard/i,
      })
    ).not.toBeInTheDocument();
  });

  // TEST 6: Admin can access admin dashboard
  it('allows admins to access the admin dashboard', async () => {
    localStorage.setItem('ticket_token', 'admin-token');

    mockApiForUser(adminUser);

    visit('/admin');

    expect(
      await screen.findByRole('heading', {
        name: /Admin Dashboard/i,
      })
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe('/admin');
  });

  // TEST 7: Authenticated user can access bookings
  it('allows authenticated users to access their bookings', async () => {
    localStorage.setItem('ticket_token', 'user-token');

    mockApiForUser(regularUser);

    visit('/bookings');

    expect(
      await screen.findByRole('heading', {
        name: /My Bookings/i,
      })
    ).toBeInTheDocument();

    expect(window.location.pathname).toBe('/bookings');
  });

  // TEST 8: Unknown route redirects home
  it('redirects unknown routes to the homepage', async () => {
    visit('/unknown-page');

    await waitFor(() => {
      expect(window.location.pathname).toBe('/');
    });

    expect(
      await screen.findByRole('heading', {
        name: /explore upcoming events/i,
      })
    ).toBeInTheDocument();
  });
});
