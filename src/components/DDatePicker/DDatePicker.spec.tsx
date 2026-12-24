import { render, screen } from '@testing-library/react';
import DDatePicker from './DDatePicker';

it('should render datepicker', () => {
  const props = {
    onChange: jest.fn(),
    id: 'datepicker',
  };

  const { container } = render(
    <DDatePicker {...props} />,
  );

  const input = container.querySelector('#datepicker');
  const button = container.querySelector('button[aria-label="open calendar"]');
  const icon = button?.querySelector('.d-icon');

  expect(input).toBeInTheDocument();
  expect(input).toHaveAttribute('type', 'text');
  expect(button).toBeInTheDocument();
  expect(icon).toBeInTheDocument();
  expect(icon?.querySelector('svg')).toBeInTheDocument();
});

describe('<DDatePicker /> header aria labels', () => {
  it('should name the year buttons in the given language', () => {
    render(
      <DDatePicker
        onChange={jest.fn()}
        inputAriaLabel="Año"
        showYearPicker
        open
        headerPrevYearAriaLabel="Año anterior"
        headerNextYearAriaLabel="Año siguiente"
      />,
    );

    expect(screen.getByRole('button', { name: 'Año anterior' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Año siguiente' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'decrease year' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'increase year' })).not.toBeInTheDocument();
  });

  it('should keep the English names without the props', () => {
    render(
      <DDatePicker
        onChange={jest.fn()}
        inputAriaLabel="Year"
        showYearPicker
        open
      />,
    );

    expect(screen.getByRole('button', { name: 'decrease year' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'increase year' })).toBeInTheDocument();
  });
});
