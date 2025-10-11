import React, { useState } from 'react';
import { candidateService } from '../services/candidate.service';
import { CreateCandidateData } from '../types/candidate.types';
import './AddCandidateForm.css';

interface AddCandidateFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const AddCandidateForm: React.FC<AddCandidateFormProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<CreateCandidateData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

      if (!allowedTypes.includes(file.type)) {
        setFieldErrors((prev) => ({
          ...prev,
          cv: 'Only PDF and Word documents are allowed',
        }));
        setCvFile(null);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setFieldErrors((prev) => ({
          ...prev,
          cv: 'File size must be less than 5MB',
        }));
        setCvFile(null);
        return;
      }

      setCvFile(file);
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.cv;
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required';
    } else if (formData.firstName.trim().length < 2) {
      errors.firstName = 'First name must be at least 2 characters';
    }

    if (!formData.lastName.trim()) {
      errors.lastName = 'Last name is required';
    } else if (formData.lastName.trim().length < 2) {
      errors.lastName = 'Last name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    if (formData.phone && !/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/.test(formData.phone)) {
      errors.phone = 'Invalid phone number format';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      const dataToSubmit: CreateCandidateData = {
        ...formData,
        cv: cvFile || undefined,
      };

      await candidateService.createCandidate(dataToSubmit);
      onSuccess();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to add candidate';
      setError(errorMessage);

      if (err.response?.data?.errors) {
        const validationErrors: Record<string, string> = {};
        err.response.data.errors.forEach((error: any) => {
          validationErrors[error.path] = error.msg;
        });
        setFieldErrors(validationErrors);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-candidate-form">
      <h2>Add New Candidate</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="firstName">
              First Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              className={fieldErrors.firstName ? 'error' : ''}
            />
            {fieldErrors.firstName && (
              <span className="error-message">{fieldErrors.firstName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="lastName">
              Last Name <span className="required">*</span>
            </label>
            <input
              type="text"
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              className={fieldErrors.lastName ? 'error' : ''}
            />
            {fieldErrors.lastName && (
              <span className="error-message">{fieldErrors.lastName}</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="email">
            Email <span className="required">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleInputChange}
            className={fieldErrors.email ? 'error' : ''}
          />
          {fieldErrors.email && (
            <span className="error-message">{fieldErrors.email}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className={fieldErrors.phone ? 'error' : ''}
            placeholder="+1 (555) 123-4567"
          />
          {fieldErrors.phone && (
            <span className="error-message">{fieldErrors.phone}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="address">Address</label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            rows={3}
            className={fieldErrors.address ? 'error' : ''}
          />
          {fieldErrors.address && (
            <span className="error-message">{fieldErrors.address}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="cv">CV (PDF or Word)</label>
          <input
            type="file"
            id="cv"
            name="cv"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className={fieldErrors.cv ? 'error' : ''}
          />
          {fieldErrors.cv && (
            <span className="error-message">{fieldErrors.cv}</span>
          )}
          <small className="help-text">Max file size: 5MB</small>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add Candidate'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddCandidateForm;
