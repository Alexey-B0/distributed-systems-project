import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginForm from './LogInForm';
import { useAuth } from '../hooks/useAuth';
import { BrokerError } from '../errors/BrokerError';

jest.mock('../hooks/useAuth');

const mockLogin = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();

  (useAuth as jest.Mock).mockReturnValue({
    login: mockLogin,
  });
});

const setup = (onSwitchToSignUp = jest.fn()) => {
  render(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
  return { onSwitchToSignUp };
};

describe('LoginForm', () => {
  it('renders the form inputs and button', () => {
    setup();

    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });

  it('calls login and alerts on success', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    mockLogin.mockResolvedValueOnce({ data: { message: 'Welcome back!' } });

    setup();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'testuser' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'testpass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('testuser', 'testpass');
      expect(alertSpy).toHaveBeenCalledWith('Welcome back!');
    });

    alertSpy.mockRestore();
  });

  it('displays error message if user not found (404)', async () => {
    mockLogin.mockRejectedValueOnce(new BrokerError('User not found', 404));

    setup();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'wronguser' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrongpass' },
    });

    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/user not found, please enter the data again/i)
      ).toBeInTheDocument();
    });
  });

  it('alerts on any other login error', async () => {
    const alertSpy = jest.spyOn(window, 'alert').mockImplementation(() => {});
    mockLogin.mockRejectedValueOnce(
      new BrokerError('Internal server error', 500)
    );

    setup();

    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: 'someone' },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'wrong' },
    });

    fireEvent.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith('Internal server error');
    });

    alertSpy.mockRestore();
  });

  it('calls onSwitchToSignUp when clicking "Sign Up"', () => {
    const onSwitch = jest.fn();
    setup(onSwitch);

    fireEvent.click(screen.getByText(/sign up/i));

    expect(onSwitch).toHaveBeenCalled();
  });
});
