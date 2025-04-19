import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LoginForm from './LogInForm';

const mockLogin = jest.fn();

jest.mock('../api/BrokerService', () => ({
  getUser: jest.fn(),
}));

jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    createUser: jest.fn(),
    login: mockLogin,
    logout: jest.fn(),
    user: [],
  }),
}));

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

  it('alerts on successful login', async () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});

    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);

    mockLogin.mockResolvedValueOnce({ status: 200 });

    const user = screen.getByRole('textbox', { name: /username/i });
    const pass = screen.getByLabelText(/password/i);
    const submit = screen.getByRole('button', { name: /log in/i });

    fireEvent.change(user, { target: { value: 'bob' } });
    fireEvent.change(pass, { target: { value: 'secret' } });
    fireEvent.click(submit);

    await screen.findByRole('button', { name: /log in/i }); // awaiting for form to re-render

    expect(window.alert).toHaveBeenCalledWith('Sign in successful!');
  });

  it('calls onSwitchToSignUp when "Sign Up" is clicked', () => {
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
    const signUpBtn = screen.getByRole('button', { name: /sign up/i });
    fireEvent.click(signUpBtn);
    expect(onSwitchToSignUp).toHaveBeenCalledTimes(1);
  });

  it('creates alert when getting user response is bad', () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
    mockLogin.mockResolvedValueOnce({ status: 500 });

    const user = screen.getByRole('textbox', { name: /username/i });
    const pass = screen.getByLabelText(/password/i);
    const submit = screen.getByRole('button', { name: /log in/i });

    fireEvent.change(user, { target: { value: 'bob' } });
    fireEvent.change(pass, { target: { value: 'secret' } });
    fireEvent.click(submit);

    return waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'We are experiencing some difficluties on our end. Please try again later'
      );
    });
  });

  it('creates alert when getting user response is undefined', () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
    mockLogin.mockResolvedValueOnce(undefined);

    const user = screen.getByRole('textbox', { name: /username/i });
    const pass = screen.getByLabelText(/password/i);
    const submit = screen.getByRole('button', { name: /log in/i });

    fireEvent.change(user, { target: { value: 'bob' } });
    fireEvent.change(pass, { target: { value: 'secret' } });
    fireEvent.click(submit);

    return waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'A network error has occured, please check your connection'
      );
    });
  });

  it('creates alert when getting user return not found', () => {
    jest.spyOn(window, 'alert').mockImplementation(() => {});
    renderWithTheme(<LoginForm onSwitchToSignUp={onSwitchToSignUp} />);
    mockLogin.mockResolvedValueOnce({ status: 404 });

    const user = screen.getByRole('textbox', { name: /username/i });
    const pass = screen.getByLabelText(/password/i);
    const submit = screen.getByRole('button', { name: /log in/i });

    fireEvent.change(user, { target: { value: 'bob' } });
    fireEvent.change(pass, { target: { value: 'secret' } });
    fireEvent.click(submit);

    return waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        'User not found, please enter the data again'
      );
    });
  });
});
