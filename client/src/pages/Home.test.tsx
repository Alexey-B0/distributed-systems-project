import { render, screen } from '@testing-library/react';
import Home from '../pages/Home';
import { MemoryRouter } from 'react-router-dom';

describe('Home Component', () => {
  it('renders the Navbar component', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.getByText('Shop Front')).toBeInTheDocument();
  });
});
