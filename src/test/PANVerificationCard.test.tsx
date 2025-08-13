import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PANVerificationCard from '../components/PANVerificationCard';

describe('PANVerificationCard', () => {
  it('shows error when organization type is not selected', () => {
    render(<PANVerificationCard />);
    const orgSelect = screen.getByLabelText(/Type of Organisation/i);
    fireEvent.blur(orgSelect);
    expect(screen.getByText(/❌ Incorrect/)).toBeInTheDocument();
  });

  it('validates Aadhaar number correctly', () => {
    render(<PANVerificationCard />);
    const aadhaarInput = screen.getByLabelText(/Aadhaar Number/i);
    fireEvent.change(aadhaarInput, { target: { value: '123' } });
    fireEvent.blur(aadhaarInput);
    expect(screen.getByText(/❌ Incorrect/)).toBeInTheDocument();
    fireEvent.change(aadhaarInput, { target: { value: '123456789012' } });
    fireEvent.blur(aadhaarInput);
    expect(screen.getByText(/✅ Correct/)).toBeInTheDocument();
  });

  it('validates Entrepreneur Name correctly', () => {
    render(<PANVerificationCard />);
    const nameInput = screen.getByLabelText(/Entrepreneur Name/i);
    fireEvent.change(nameInput, { target: { value: 'Jo' } });
    fireEvent.blur(nameInput);
    expect(screen.getByText(/❌ Incorrect/)).toBeInTheDocument();
    fireEvent.change(nameInput, { target: { value: 'John' } });
    fireEvent.blur(nameInput);
    expect(screen.getByText(/✅ Correct/)).toBeInTheDocument();
  });
});
