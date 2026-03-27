import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '@/pages/LoginPage';

describe('LoginPage', () => {
  it('renders correctly', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );
    const linkElement = screen.getByTestId('login-heading');
    expect(linkElement).toBeInTheDocument();
  });
});