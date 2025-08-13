import React, { useState } from 'react';
import axios from 'axios';
import formSchema from './aadhaarFormSchema.json';
const apiUrl = process.env.REACT_APP_API_URL;

interface AadhaarVerificationCardProps {
  onOtpVerified: () => void;
}

const AadhaarVerificationCard: React.FC<AadhaarVerificationCardProps> = ({ onOtpVerified }) => {
  const [formData, setFormData] = useState<{ [key: string]: any }>({});
  const [otpSent, setOtpSent] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationSuccess, setValidationSuccess] = useState<string | null>(null);
  const [validationOtp, setValidationotp] = useState<string | null>(null);

  // Validate a single field
  const validateField = (id: string, value: any) => {
    const field = formSchema.find(f => f.id === id);
    if (!field?.validation) return;

    if (field.validation.required && (value === "" || value === false || value === undefined)) {
      setErrors(prev => ({ ...prev, [id]: field.validation.errorMessage }));
    } else if (field.validation.pattern && value && !new RegExp(field.validation.pattern).test(value)) {
      setErrors(prev => ({ ...prev, [id]: field.validation.errorMessage }));
    } else {
      setErrors(prev => {
        const { [id]: _, ...rest } = prev; // remove error for this field
        return rest;
      });
    }
  };

  // Validate all fields (optionally only visible)
  const validateFields = (onlyVisible: boolean = false) => {
    const newErrors: { [key: string]: string } = {};

    formSchema.forEach(field => {
      if (onlyVisible && field.showOnOtpSent && !otpSent) return;
      if (field.showOnOtpSent && !otpSent) return;

      const value = formData[field.id];
      if (field.validation?.required && (value === "" || value === false || value === undefined)) {
        newErrors[field.id] = field.validation.errorMessage;
        return;
      }
      if (field.validation?.pattern && value && !new RegExp(field.validation.pattern).test(value)) {
        newErrors[field.id] = field.validation.errorMessage;
        return;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (id: string, value: any) => {
    setFormData(prev => ({ ...prev, [id]: value }));
    validateField(id, value);
  };

  const handleGenerateOtp = async () => {
    setValidationError("");
    if (!validateFields()) return;
    setOtpSent(true);

    try {
      console.log(apiUrl);
      
      const response = await axios.post(`${apiUrl}/udyam/verify-aadhaar`, {
        Aadhaar: formData.aadhaarNumber,
        Name: formData.entrepreneurName,
      });
      setValidationSuccess(response.data.message);
    } catch (error) {
      setValidationError(
        "\n 1) There is error in Aadhaar Validation/Authentication.\n2) Your Aadhaar has not been validated hence you cannot register Udyam.\n3) Please Visit Your Nearest Aadhaar Enrolment Centre."
      );
      console.error('OTP generation failed', error);
    }
  };

  const handleValidateOtp = async () => {
    setValidationSuccess("");
    setValidationError("");
    if (!validateFields(true)) return;

    try {
      const response = await axios.post(`${apiUrl}/udyam/verify-otp`, {
        Aadhaar: formData.aadhaarNumber,
        otpValue: formData.otp,
      });
      setValidationotp(response.data.message);
      onOtpVerified();
    } catch (error) {
      setValidationError('Incorrect OTP, Re-enter correct OTP.');
      console.error('OTP verification failed', error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-5xl mx-auto p-4 md:p-8 my-8">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 rounded-t-lg">
        <h1 className="text-xl font-semibold">Aadhaar Verification With OTP</h1>
      </div>

      {/* Form */}
      <div className="p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {formSchema
            .filter(f => !f.showOnOtpSent || otpSent)
            .filter(f => f.type !== 'checkbox')
            .map(field => {
              const hasError = !!errors[field.id];
              const isValid = formData[field.id] && !hasError;

              return (
                <div key={field.id}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{field.label}</label>
                  <input
                    type={field.type}
                    maxLength={field.maxLength}
                    value={formData[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    className={`w-full px-3 py-2 bg-gray-100 border ${
                      hasError
                        ? 'border-red-500'
                        : isValid
                        ? 'border-green-500'
                        : 'border-gray-300'
                    } rounded-md text-gray-700 focus:outline-none focus:ring-2 ${
                      hasError
                        ? 'focus:ring-red-500'
                        : isValid
                        ? 'focus:ring-green-500'
                        : 'focus:ring-blue-500'
                    }`}
                    placeholder={field.placeholder}
                  />

                  {/* Real-time messages */}
                  {hasError && <span className="text-red-500 text-xs">{errors[field.id]}</span>}
                  {isValid && <span className="text-green-500 text-xs">✔ Correct</span>}

                  {field.helperText && <p className="text-sm text-gray-600 mt-1">{field.helperText}</p>}
                </div>
              );
            })}
        </div>

        {/* Static Info List */}
        <div>
          <ul>
            <li>Aadhaar number shall be required for Udyam Registration.</li>
            <li>The Aadhaar number shall be of the proprietor ...</li>
            <li>In case of a Company ...</li>
          </ul>
        </div>

        {/* Consent Checkbox */}
        {formSchema
          .filter(f => f.type === 'checkbox')
          .map(field => {
            const hasError = !!errors[field.id];
            const isValid = formData[field.id] && !hasError;

            return (
              <div key={field.id} className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  id={field.id}
                  checked={formData[field.id] || false}
                  onChange={e => handleChange(field.id, e.target.checked)}
                  className={`mt-1 h-4 w-4 ${
                    hasError ? 'border-red-500' : isValid ? 'border-green-500' : 'border-gray-300'
                  } rounded`}
                />
                <label htmlFor={field.id} className="text-sm text-gray-700 leading-relaxed">
                  {field.label}
                </label>
                {hasError && <span className="text-red-500 text-xs">{errors[field.id]}</span>}
                {isValid && <span className="text-green-500 text-xs">✔ Correct</span>}
              </div>
            );
          })}

        {/* Validation Error / Success */}
        {validationError && <p className="text-red-600 text-xs">{validationError}</p>}
        {validationSuccess && (
          <div className="space-y-2">
            <p className="text-green-600 text-sm">{validationSuccess}</p>
          </div>
        )}

        {/* Buttons */}
        <div className="flex space-x-4">
          <button
            type="button"
            onClick={handleGenerateOtp}
            disabled={otpSent}
            className={`bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              otpSent ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Generate OTP
          </button>

          {otpSent && (
            <button
              type="button"
              onClick={handleValidateOtp}
              className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Validate OTP
            </button>
          )}
        </div>

        {/* OTP Validation Message */}
        {validationOtp && <p className="text-green-500">{validationOtp}</p>}
      </div>
    </div>
  );
};

export default AadhaarVerificationCard;
