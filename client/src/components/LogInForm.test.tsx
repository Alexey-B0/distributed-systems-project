import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LoginForm from './LogInForm';

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>);

describe('LoginForm', () => {
  let onSwitchToSignUp: jest.Mock;

  beforeEach(() => {
    onSwitchToSignUp = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders all fields and links', () => {
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);

    expect(
      screen.getByRole('heading', { name: /log in/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('textbox', { name: /username/i })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();

    expect(screen.getByText(/forgot password\?/i)).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /sign up/i })
    ).toBeInTheDocument();
  });

  it('updates inputs on change', () => {
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
    const user = screen.getByRole('textbox', { name: /username/i });
    const pass = screen.getByLabelText(/password/i);

    fireEvent.change(user, { target: { value: 'alice' } });
    fireEvent.change(pass, { target: { value: 'hunter2' } });

    expect((user as HTMLInputElement).value).toBe('alice');
    expect((pass as HTMLInputElement).value).toBe('hunter2');
  });

  it('logs credentials on submit', () => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);

    const user = screen.getByRole('textbox', { name: /username/i });
    const pass = screen.getByLabelText(/password/i);
    const submit = screen.getByRole('button', { name: /log in/i });

    fireEvent.change(user, { target: { value: 'bob' } });
    fireEvent.change(pass, { target: { value: 'secret' } });
    fireEvent.click(submit);

    expect(console.log).toHaveBeenCalledWith('Logging in with', {
      username: 'bob',
      password: 'secret',
    });
  });

  it('calls onSwitchToSignUp when "Sign Up" is clicked', () => {
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
    const signUpBtn = screen.getByRole('button', { name: /sign up/i });
    fireEvent.click(signUpBtn);
    expect(onSwitchToSignUp).toHaveBeenCalledTimes(1);
  });
});
