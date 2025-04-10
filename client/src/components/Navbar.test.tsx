import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom'; // needed as the Navbar uses Link from react-router-dom
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('renders the navbar with shop icon and links', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const logoButton = screen.getByLabelText('logo');
    expect(logoButton).toBeInTheDocument();

    expect(screen.getByText('Shop Front')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Page 1')).toBeInTheDocument();
  });

  it('has correct link href attributes', () => {
    render(
      <MemoryRouter>
        <Navbar />
      </MemoryRouter>
    );

    const homeLink = screen.getByText('Home').closest('a');
    const page1Link = screen.getByText('Page 1').closest('a');
    const logoLink = screen.getByLabelText('logo').closest('a');

    expect(homeLink).toHaveAttribute('href', '/');
    expect(page1Link).toHaveAttribute('href', '/page1');
    expect(logoLink).toHaveAttribute('href', '/');
  });
});
