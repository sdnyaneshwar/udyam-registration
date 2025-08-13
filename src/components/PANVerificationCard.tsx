import axios from 'axios'
import { Divide } from 'lucide-react'
import React, { useState } from 'react'
const apiUrl = process.env.REACT_APP_API_URL;

interface FieldSchema {
  id: string
  label: string
  type: string
  name: string
  options?: { value: string; label: string }[]
}

const panFormSchema: FieldSchema[] = [
  {
    id: 'organizationType',
    label: '3. Type of Organisation / संगठन के प्रकार',
    type: 'select',
    name: 'organizationType',
    options: [
      { value: '', label: 'Type of Organisation / संगठन के प्रकार' },
      { value: '1', label: '1. Proprietary / एकल स्वामित्व' },
      { value: '2', label: '2. Hindu Undivided Family / हिंदू अविभाजित परिवार (एचयूएफ)' },
      { value: '3', label: '3. Partnership / पार्टनरशिप' },
      { value: '4', label: '4. Co-Operative / सहकारी' },
      { value: '5', label: '5. Private Limited Company / प्राइवेट लिमिटेड कंपनी' },
      { value: '6', label: '6. Public Limited Company / पब्लिक लिमिटेड कंपनी' },
      { value: '7', label: '7. Self Help Group / स्वयं सहायता समूह' },
      { value: '8', label: '8. Limited Liability Partnership / सीमित दायित्व भागीदारी' },
      { value: '9', label: '9. Society / सोसाइटी' },
      { value: '10', label: '10. Trust / ट्रस्ट' },
      { value: '11', label: '11. Others / अन्य' }
    ]
  },
  {
    id: 'panNumber',
    label: '4.1 PAN / पैन',
    type: 'text',
    name: 'panNumber'
  },
  {
    id: 'panHolderName',
    label: '4.1.1 Name of PAN Holder / पैन धारक का नाम',
    type: 'text',
    name: 'panHolderName'
  },
  {
    id: 'dateOfBirth',
    label: '4.1.2 DOB or DOI as per PAN / पैन के अनुसार जन्म तिथि या निगमन तिथि',
    type: 'date',
    name: 'dateOfBirth'
  }
]

const PANVerificationCard: React.FC = () => {
  const formatDateToDDMMYYYY = (dateString: string): string => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const [formData, setFormData] = useState<Record<string, string>>(
    panFormSchema.reduce((acc, field) => {
      acc[field.name] = ''
      return acc
    }, {} as Record<string, string>)
  )
  const [isConsentChecked, setIsConsentChecked] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitResponse, setsubmitResponse] = useState("")

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async () => {
    const allFilled = panFormSchema.every(field => formData[field.name].trim() !== '');

    if (allFilled && isConsentChecked) {
      try {
        const payload = {
          Organisation: formData.organizationType,
          PAN: formData.panNumber,
          Name: formData.panHolderName,
          DOB: formatDateToDDMMYYYY(formData.dateOfBirth),
        };

        console.log("Sending payload:", payload);

        const response = await axios.post(`${apiUrl}/udyam/verify-pan`, payload, {
          headers: { 'Content-Type': 'application/json' }
        });

        const data = response.data;

        setsubmitResponse(data.message || "No message received from server.");
        setIsSubmitted(true);

      } catch (error: any) {
        const errorMsg = error.response?.data?.error || "PAN verification failed. Please try again later.";
        console.error("Error submitting PAN data:", error);
        setsubmitResponse(errorMsg);
        setIsSubmitted(true);
      }
    } else {
      alert('Please fill all fields and give consent');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden max-w-5xl mx-auto p-4 md:p-8 my-8">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 rounded-t-lg">
        <h1 className="text-xl font-semibold">PAN Verification</h1>
      </div>

      {/* Content */}
      <div className="p-4 md:p-6 space-y-6">
        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {panFormSchema.map((field, idx) => (
            <div key={field.id}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {field.options?.map(opt => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              )}
            </div>
          ))}
        </div>

        {/* Consent */}
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            id="consent"
            className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-600 border-gray-300 rounded"
            checked={isConsentChecked}
            onChange={e => setIsConsentChecked(e.target.checked)}
          />
          <label htmlFor="consent" className="text-sm text-gray-700 leading-relaxed">
            I, the holder of the above PAN, hereby give my consent to Ministry of MSME, Government of India, for using my data/ information available in the Income Tax Returns filed by me, and also the same available in the GST Returns and also from other Government organizations, for MSME classification and other official purposes, in pursuance of the MSMED Act, 2006.
          </label>
        </div>

        {/* Success Message */}
        {isSubmitted && (
          submitResponse.toLowerCase().includes('error') || submitResponse.toLowerCase().includes('fail') ? (
            <div className="bg-red-100 border-l-4 border-red-600 text-red-700 p-4 rounded">
              <p className="font-medium">{submitResponse}</p>
            </div>
          ) : (
            <div className="bg-green-50 border-l-4 border-blue-600 p-4 rounded">
              <div className="text-sm">
                <p className="text-green-800 font-medium mb-2">
                  {submitResponse}
                </p>
                <p className="text-green-800">
                  GSTIN (As per applicability of CGST Act 2017 and as notified by the ministry of MSME{' '}
                  <span className="text-blue-600 underline cursor-pointer">
                    vide S.O. 1055(E) dated 05th March 2021
                  </span>
                  ) is required for{' '}
                  <span className="font-medium">Udyam Registration w.e.f. 01.04.2021</span>. You are advised to{' '}
                  <span className="font-medium">apply for GSTIN</span> suitably to avoid any inconvenience.
                </p>
              </div>
            </div>
          )
        )}

        {/* Submit */}
        <div className="flex justify-start">
          <button
            onClick={handleSubmit}
            disabled={isSubmitted}
            className={`bg-blue-600 text-white font-medium py-2 px-6 rounded-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-600 ${
              isSubmitted ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'
            }`}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  )
}

export default PANVerificationCard