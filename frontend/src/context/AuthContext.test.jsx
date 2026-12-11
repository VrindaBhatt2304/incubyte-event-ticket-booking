
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  render,
  screen,
  fireEvent,
  waitFor,
} from '@testing-library/react';

import { AuthProvider, useAuth } from './AuthContext';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
  },
}));

function AuthTester() {
  const { user, loading, signIn, signOut } = useAuth();

  if (loading) {
    return <p>Loading authentication...</p>;
  }

  return (
    <div>
      <p data-testid="auth-user">
        {user ? user.name : 'Guest'}
      </p>

      <button
        onClick={() =>
          signIn('test-token', {
            _id: 'user-1',
            name: 'Test User',
            role: 'user',
          })
        }
      >
        Sign in
      </button>

      <button onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('starts as a guest when no token exists', async () => {
    render(
      <AuthProvider>
        <AuthTester />
      </AuthProvider>
    );

    expect(
      await screen.findByText('Guest')
    ).toBeInTheDocument();

    expect(api.get).not.toHaveBeenCalled();
  });

  it('stores the JWT token when a user signs in', async () => {
    render(
      <AuthProvider>
        <AuthTester />
      </AuthProvider>
    );

    await screen.findByText('Guest');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Sign in',
      })
    );

    expect(
      localStorage.getItem('ticket_token')
    ).toBe('test-token');

    expect(
      screen.getByTestId('auth-user')
    ).toHaveTextContent('Test User');
  });

  it('restores the user session from a stored JWT', async () => {
    localStorage.setItem('ticket_token', 'saved-token');

    api.get.mockResolvedValue({
      data: {
        user: {
          _id: 'user-1',
          name: 'Returning User',
          role: 'user',
        },
      },
    });

    render(
      <AuthProvider>
        <AuthTester />
      </AuthProvider>
    );

    expect(
      await screen.findByText('Returning User')
    ).toBeInTheDocument();

    expect(api.get).toHaveBeenCalledWith('/auth/me');

    expect(
      localStorage.getItem('ticket_token')
    ).toBe('saved-token');
  });

  it('removes an invalid token and returns to guest state', async () => {
    localStorage.setItem('ticket_token', 'invalid-token');

    api.get.mockRejectedValue({
      response: {
        status: 401,
      },
    });

    render(
      <AuthProvider>
        <AuthTester />
      </AuthProvider>
    );

    expect(
      await screen.findByText('Guest')
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        localStorage.getItem('ticket_token')
      ).toBeNull();
    });
  });

  it('clears the token and user session on logout', async () => {
    render(
      <AuthProvider>
        <AuthTester />
      </AuthProvider>
    );

    await screen.findByText('Guest');

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Sign in',
      })
    );

    expect(
      screen.getByText('Test User')
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Sign out',
      })
    );

    expect(
      screen.getByTestId('auth-user')
    ).toHaveTextContent('Guest');

    expect(
      localStorage.getItem('ticket_token')
    ).toBeNull();
  });
});
