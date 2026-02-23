import { render, screen } from '@testing-library/react';
import App from './App';

test('renders login page title', () => {
  render(<App />);
  const titleElement = screen.getByText(/Vehicle Rental Management System/i);
  expect(titleElement).toBeInTheDocument();
});
