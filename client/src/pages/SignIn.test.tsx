import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SignIn from './SignIn';

jest.mock('../hooks/useCart', () => ({
  useCart: () => ({
    addToCart: jest.fn(),
    clearCart: jest.fn(),
    removeFromCart: jest.fn(),
    items: [],
  }),
}));

jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    createUser: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
    user: [],
  }),
}));

describe('SignIn page', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <SignIn />
      </MemoryRouter>
    );

  it('renders Navbar and Log In form by default', () => {
    renderPage();

    expect(screen.getByText(/shop front/i)).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: /log in/i })
    ).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: /sign up/i })).toBeNull();
  });

  it('toggles to Sign Up form when you click "Sign Up" in the Log In form', () => {
    renderPage();

    const toggleToSignUp = screen.getByRole('button', { name: /^sign up$/i });
    fireEvent.click(toggleToSignUp);

    expect(
      screen.getByRole('heading', { name: /sign up/i })
    ).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: /log in/i })).toBeNull();
  });

  it('toggles back to Log In form when you click "Log In" in the Sign Up form', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));

    const toggleToLogIn = screen.getByRole('button', { name: /^log in$/i });
    fireEvent.click(toggleToLogIn);

    expect(
      screen.getByRole('heading', { name: /log in/i })
    ).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: /sign up/i })).toBeNull();
  });
});
