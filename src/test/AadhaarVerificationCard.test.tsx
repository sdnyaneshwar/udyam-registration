import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import AadhaarVerificationCard from '../components/AdharVerificationCard';
import axios from 'axios';

// ✅ Properly mock axios instance
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AadhaarVerificationCard', () => {
  const mockOnOtpVerified = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows error when Aadhaar is empty', () => {
    render(<AadhaarVerificationCard onOtpVerified={mockOnOtpVerified} />);
    fireEvent.click(screen.getByText(/Generate OTP/i));
    expect(
      screen.getByText(/Aadhaar number must be exactly 12 digits./i)
    ).toBeInTheDocument();
  });

  it('shows error for invalid Aadhaar pattern', () => {
    render(<AadhaarVerificationCard onOtpVerified={mockOnOtpVerified} />);
    fireEvent.change(screen.getByPlaceholderText(/Enter 12-digit Aadhaar/i), {
      target: { value: '12345' }
    });
    fireEvent.click(screen.getByText(/Generate OTP/i));
    expect(
      screen.getByText(/Aadhaar number must be exactly 12 digits./i)
    ).toBeInTheDocument();
  });

  it('requires consent checkbox', () => {
    render(<AadhaarVerificationCard onOtpVerified={mockOnOtpVerified} />);
    fireEvent.change(screen.getByPlaceholderText(/Enter 12-digit Aadhaar/i), {
      target: { value: '123456789012' }
    });
    fireEvent.change(screen.getByPlaceholderText(/Name as per Aadhaar/i), {
      target: { value: 'John Doe' }
    });
    fireEvent.click(screen.getByText(/Generate OTP/i));
    expect(screen.getByText(/Consent is required/i)).toBeInTheDocument();
  });

  it('sends OTP and shows success message when valid data is provided', async () => {
    // ✅ Mock resolved value matching component's usage
    mockedAxios.post.mockResolvedValueOnce({
      data: { message: 'Mock success' }
    });

    render(<AadhaarVerificationCard onOtpVerified={mockOnOtpVerified} />);
    fireEvent.change(screen.getByPlaceholderText(/Enter 12-digit Aadhaar/i), {
      target: { value: '123456789012' }
    });
    fireEvent.change(screen.getByPlaceholderText(/Name as per Aadhaar/i), {
      target: { value: 'John Doe' }
    });
    fireEvent.click(screen.getByLabelText(/I, the holder/i)); // consent
    fireEvent.click(screen.getByText(/Generate OTP/i));

    await waitFor(() => {
      expect(screen.getByText(/Mock success/i)).toBeInTheDocument();
    });
  });
});
