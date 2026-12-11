
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import Auth from './Auth';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

vi.mock('../services/api', () => ({
  default: {
    post: vi.fn(),
  },
  errorText: (error) =>
    error.response?.data?.error ||
    'Something went wrong. Please try again.',
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const signIn = vi.fn();

function renderAuth(register = false) {
  return render(
    <MemoryRouter>
      <Auth register={register} />
    </MemoryRouter>
  );
}

describe('Authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({ signIn });
  });

  it('renders the login form', () => {
    renderAuth();

    expect(
      screen.getByRole('heading', {
        name: /Welcome back/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/Email address/i)
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/Password/i)
    ).toBeInTheDocument();
  });

  it('logs in successfully with valid credentials', async () => {
    const user = {
      _id: 'user-1',
      name: 'Test User',
      role: 'user',
    };

    api.post.mockResolvedValue({
      data: {
        token: 'test-jwt-token',
        user,
      },
    });

    renderAuth();

    fireEvent.change(
      screen.getByLabelText(/Email address/i),
      { target: { value: 'test@example.com' } }
    );

    fireEvent.change(
      screen.getByLabelText(/Password/i),
      { target: { value: 'password123' } }
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Log in/i })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/auth/login',
        {
          email: 'test@example.com',
          password: 'password123',
        }
      );
    });

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith(
        'test-jwt-token',
        user
      );
    });
  });

  it('shows an error when login fails', async () => {
    api.post.mockRejectedValue({
      response: {
        data: {
          error: 'Invalid credentials',
        },
      },
    });

    renderAuth();

    fireEvent.change(
      screen.getByLabelText(/Email address/i),
      { target: { value: 'test@example.com' } }
    );

    fireEvent.change(
      screen.getByLabelText(/Password/i),
      { target: { value: 'wrongpassword' } }
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Log in/i })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Invalid credentials');

    expect(signIn).not.toHaveBeenCalled();
  });

  it('registers a new user successfully', async () => {
    const user = {
      _id: 'user-2',
      name: 'New User',
      role: 'user',
    };

    api.post.mockResolvedValue({
      data: {
        token: 'new-jwt-token',
        user,
      },
    });

    renderAuth(true);

    fireEvent.change(
      screen.getByLabelText(/Full name/i),
      { target: { value: 'New User' } }
    );

    fireEvent.change(
      screen.getByLabelText(/Email address/i),
      { target: { value: 'new@example.com' } }
    );

    fireEvent.change(
      screen.getByLabelText(/Password/i),
      { target: { value: 'password123' } }
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: /Create account/i,
      })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/auth/register',
        {
          name: 'New User',
          email: 'new@example.com',
          password: 'password123',
        }
      );
    });

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith(
        'new-jwt-token',
        user
      );
    });
  });

  it('disables login submission while the request is pending', async () => {
    let resolveLogin;

    api.post.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    renderAuth();

    fireEvent.change(
      screen.getByLabelText(/Email address/i),
      { target: { value: 'test@example.com' } }
    );

    fireEvent.change(
      screen.getByLabelText(/Password/i),
      { target: { value: 'password123' } }
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Log in/i })
    );

    expect(
      screen.getByRole('button', {
        name: /Please wait/i,
      })
    ).toBeDisabled();

    resolveLogin({
      data: {
        token: 'test-token',
        user: { _id: 'user-1', role: 'user' },
      },
    });

    await waitFor(() => {
      expect(signIn).toHaveBeenCalled();
    });
  });
});
