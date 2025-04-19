import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import SignupForm from './SignUpForm';

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>);

const mockCreateUser = jest.fn();

jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    createUser: mockCreateUser,
    login: jest.fn(),
    logout: jest.fn(),
    user: [],
  }),
}));

describe('SignupForm', () => {
  let onSwitchToLogin: jest.Mock;

  beforeEach(() => {
    onSwitchToLogin = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders all fields, the Sign Up button, and the Log In link', () => {
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);

    const [passwordInput, confirmPasswordInput] =
      screen.getAllByLabelText(/password/i);

    expect(
      screen.getByRole('heading', { name: /sign up/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('textbox', { name: /username/i })
    ).toBeInTheDocument();
    expect(passwordInput).toBeInTheDocument();
    expect(confirmPasswordInput).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /sign up/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });

  it('updates username, password, and confirm-password inputs on change', () => {
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);

    const userInput = screen.getByRole('textbox', { name: /username/i });
    const [passwordInput, confirmPasswordInput] =
      screen.getAllByLabelText(/password/i);

    fireEvent.change(userInput, { target: { value: 'alice' } });
    fireEvent.change(passwordInput, { target: { value: 'hunter2' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'hunter2' } });

    expect((userInput as HTMLInputElement).value).toBe('alice');
    expect((passwordInput as HTMLInputElement).value).toBe('hunter2');
    expect((confirmPasswordInput as HTMLInputElement).value).toBe('hunter2');
  });

  it('shows an error message when passwords do not match', () => {
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);

    const userInput = screen.getByRole('textbox', { name: /username/i });
    const [passwordInput, confirmPasswordInput] =
      screen.getAllByLabelText(/password/i);
    const submitBtn = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(userInput, { target: { value: 'bob' } });
    fireEvent.change(passwordInput, { target: { value: 'pass1' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'pass2' } });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it('creates alert when user is created', () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);
    mockCreateUser.mockResolvedValueOnce({ status: 200 });

    const userInput = screen.getByRole('textbox', { name: /username/i });
    const [passwordInput, confirmPasswordInput] =
      screen.getAllByLabelText(/password/i);
    const submitBtn = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(userInput, { target: { value: 'carol' } });
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'secret123' } });
    fireEvent.click(submitBtn);

    return waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('User created successfully!');
    });
  });

  it('calls onSwitchToLogin when the "Log In" link is clicked', () => {
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);

    const loginLink = screen.getByRole('button', { name: /log in/i });
    fireEvent.click(loginLink);

    expect(onSwitchToLogin).toHaveBeenCalledTimes(1);
  });

  it('creates alert when creating user response is undefined', () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);
    mockCreateUser.mockResolvedValueOnce(undefined);

    const userInput = screen.getByRole('textbox', { name: /username/i });
    const [passwordInput, confirmPasswordInput] =
      screen.getAllByLabelText(/password/i);
    const submitBtn = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(userInput, { target: { value: 'carol' } });
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'secret123' } });
    fireEvent.click(submitBtn);

    return waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'A network error has occured, please check your connection'
      );
    });
  });

  it('creates alert when creating user response is bad', () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    renderWithTheme(<SignupForm onSwitchToLogin={onSwitchToLogin} />);
    mockCreateUser.mockResolvedValueOnce({ status: 500 });

    const userInput = screen.getByRole('textbox', { name: /username/i });
    const [passwordInput, confirmPasswordInput] =
      screen.getAllByLabelText(/password/i);
    const submitBtn = screen.getByRole('button', { name: /sign up/i });

    fireEvent.change(userInput, { target: { value: 'carol' } });
    fireEvent.change(passwordInput, { target: { value: 'secret123' } });
    fireEvent.change(confirmPasswordInput, { target: { value: 'secret123' } });
    fireEvent.click(submitBtn);

    return waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'We are experiencing some difficluties on our end. Please try again later'
      );
    });
  });
});
