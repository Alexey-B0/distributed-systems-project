import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SignupForm from './SignUpForm';
import { useAuth } from '../hooks/useAuth';
import { BrokerError } from '../errors/BrokerError';

jest.mock('../hooks/useAuth');

describe('SignupForm', () => {
  const mockCreateUser = jest.fn();
  const mockSwitchToLogin = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({
      createUser: mockCreateUser,
    });
  });

  const fillForm = (
    username = 'newuser',
    password = 'password123',
    confirm = 'password123'
  ) => {
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: username },
    });

    fireEvent.change(screen.getByTestId('password').querySelector('input')!, {
      target: { value: password },
    });

    fireEvent.change(
      screen.getByTestId('confirm_password').querySelector('input')!,
      {
        target: { value: confirm },
      }
    );
  };

  it('renders all input fields and sign-up button', () => {
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByTestId('password')).toBeInTheDocument();
    expect(screen.getByTestId('confirm_password')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /sign up/i })
    ).toBeInTheDocument();
  });

  it('displays error if passwords do not match', async () => {
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    fillForm('testuser', 'abc123', 'differentpass');

    fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

    expect(
      await screen.findByText(/passwords do not match/i)
    ).toBeInTheDocument();
    expect(mockCreateUser).not.toHaveBeenCalled();
  });

  it('calls createUser on valid submission', async () => {
    mockCreateUser.mockResolvedValueOnce({ data: { message: 'Welcome!' } });
    window.alert = jest.fn();

    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    fillForm();

    fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

    await waitFor(() => {
      expect(mockCreateUser).toHaveBeenCalledWith('newuser', 'password123');
      expect(window.alert).toHaveBeenCalledWith('Welcome!');
    });
  });

  it('shows custom BrokerError message if statusCode is 409', async () => {
    const error = new BrokerError('User already exists', 409);
    mockCreateUser.mockRejectedValueOnce(error);

    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    fillForm();
    fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

    waitFor(() => {
      expect(screen.findByText(/User already exists/i)).toBeInTheDocument();
    });
  });

  it('alerts for other BrokerError types', async () => {
    const error = new BrokerError('Internal server error', 500);
    mockCreateUser.mockRejectedValueOnce(error);
    window.alert = jest.fn();

    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    fillForm();
    fireEvent.click(screen.getByRole('button', { name: /sign up/i }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Internal server error');
    });
  });

  it('calls onSwitchToLogin when "Log In" is clicked', () => {
    render(<SignupForm onSwitchToLogin={mockSwitchToLogin} />);

    fireEvent.click(screen.getByText(/log in/i));

    expect(mockSwitchToLogin).toHaveBeenCalled();
  });
});
