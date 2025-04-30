import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from './AuthContext';
import { useAuth } from '../hooks/useAuth';
import BrokerService from '../api/BrokerService';

jest.mock('../api/BrokerService');

const Capture = () => {
  const { user, login, createUser, logout } = useAuth();

  return (
    <div>
      <div data-testid="user">{user ? user.username : 'No user'}</div>
      <button onClick={() => login('testuser', 'testpassword').catch((e) => e)}>
        Login
      </button>
      <button
        onClick={() => createUser('newuser', 'newpassword').catch((e) => e)}
      >
        Create User
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('useAuth + AuthProvider', () => {
  it('should login and set user', async () => {
    (BrokerService.verifyUser as jest.Mock).mockResolvedValueOnce({
      data: { message: 'Login successful' },
    });

    render(
      <AuthProvider>
        <Capture />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('testuser');
    });
  });

  it('should create a user and set user', async () => {
    (BrokerService.addUser as jest.Mock).mockResolvedValueOnce({
      data: { message: 'User created successfully' },
    });

    render(
      <AuthProvider>
        <Capture />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Create User'));

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('newuser');
    });
  });

  it('should logout and clear user', async () => {
    render(
      <AuthProvider>
        <Capture />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('testuser');
    });

    fireEvent.click(screen.getByText('Logout'));

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No user');
    });
  });

  it('should throw error if used outside AuthProvider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<Capture />);
    }).toThrowError('useAuth must be inside AuthProvider');

    spy.mockRestore();
  });

  it('should handle login failure gracefully', async () => {
    (BrokerService.verifyUser as jest.Mock).mockRejectedValueOnce({
      response: { data: { message: 'Invalid credentials' } },
    });

    render(
      <AuthProvider>
        <Capture />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No user');
    });
  });

  it('should handle create user failure gracefully', async () => {
    (BrokerService.addUser as jest.Mock).mockRejectedValueOnce({
      response: { data: { message: 'Username already taken' } },
    });

    render(
      <AuthProvider>
        <Capture />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Create User'));

    await waitFor(() => {
      expect(screen.getByTestId('user')).toHaveTextContent('No user');
    });
  });
});
