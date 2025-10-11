import React, { useState } from 'react';
import { candidateService } from '../services/candidate.service';
import {
  CreateCandidateData,
  EducationEntry,
  WorkExperienceEntry,
} from '../types/candidate.types';
import './AddCandidateForm.css';

interface AddCandidateFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const AddCandidateForm: React.FC<AddCandidateFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [education, setEducation] = useState<EducationEntry[]>([
    {
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
    },
  ]);

  const [workExperience, setWorkExperience] = useState<WorkExperienceEntry[]>([
    {
      company: '',
      position: '',
      description: '',
      startDate: '',
      endDate: '',
      current: false,
    },
  ]);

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

  const handleEducationChange = (
    index: number,
    field: keyof EducationEntry,
    value: string
  ) => {
    const newEducation = [...education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setEducation(newEducation);
    if (fieldErrors[`education.${index}.${field}`]) {
      const key = `education.${index}.${field}`;
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const addEducation = () => {
    setEducation([
      ...education,
      {
        institution: '',
        degree: '',
        fieldOfStudy: '',
        startDate: '',
        endDate: '',
      },
    ]);
  };

  const removeEducation = (index: number) => {
    if (education.length > 1) {
      setEducation(education.filter((_, i) => i !== index));
    }
  };

  const handleWorkExperienceChange = (
    index: number,
    field: keyof WorkExperienceEntry,
    value: string | boolean
  ) => {
    const newWorkExperience = [...workExperience];
    newWorkExperience[index] = { ...newWorkExperience[index], [field]: value };
    setWorkExperience(newWorkExperience);
    if (fieldErrors[`workExperience.${index}.${field}`]) {
      const key = `workExperience.${index}.${field}`;
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const addWorkExperience = () => {
    setWorkExperience([
      ...workExperience,
      {
        company: '',
        position: '',
        description: '',
        startDate: '',
        endDate: '',
        current: false,
      },
    ]);
  };

  const removeWorkExperience = (index: number) => {
    if (workExperience.length > 1) {
      setWorkExperience(workExperience.filter((_, i) => i !== index));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];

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

    // Basic fields validation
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

    if (!formData.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.phone)) {
      errors.phone = 'Phone must be in E.164 format (e.g., +14155552671)';
    }

    if (!formData.address.trim()) {
      errors.address = 'Address is required';
    } else if (formData.address.trim().length < 5) {
      errors.address = 'Address must be at least 5 characters';
    }

    if (!cvFile) {
      errors.cv = 'CV file is required';
    }

    // Education validation
    if (education.length === 0) {
      errors.education = 'At least one education entry is required';
    } else {
      education.forEach((edu, index) => {
        if (!edu.institution.trim()) {
          errors[`education.${index}.institution`] = 'Institution is required';
        }
        if (!edu.degree.trim()) {
          errors[`education.${index}.degree`] = 'Degree is required';
        }
        if (!edu.fieldOfStudy.trim()) {
          errors[`education.${index}.fieldOfStudy`] = 'Field of study is required';
        }
        if (!edu.startDate) {
          errors[`education.${index}.startDate`] = 'Start date is required';
        }
        if (!edu.endDate) {
          errors[`education.${index}.endDate`] = 'End date is required';
        }
      });
    }

    // Work experience validation
    if (workExperience.length === 0) {
      errors.workExperience = 'At least one work experience entry is required';
    } else {
      workExperience.forEach((exp, index) => {
        if (!exp.company.trim()) {
          errors[`workExperience.${index}.company`] = 'Company is required';
        }
        if (!exp.position.trim()) {
          errors[`workExperience.${index}.position`] = 'Position is required';
        }
        if (!exp.description.trim()) {
          errors[`workExperience.${index}.description`] = 'Description is required';
        }
        if (!exp.startDate) {
          errors[`workExperience.${index}.startDate`] = 'Start date is required';
        }
        if (!exp.current && !exp.endDate) {
          errors[`workExperience.${index}.endDate`] =
            'End date is required (or check "Current position")';
        }
      });
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      setError('Please fix all validation errors before submitting');
      return;
    }

    try {
      setLoading(true);
      const dataToSubmit: CreateCandidateData = {
        ...formData,
        education: education,
        workExperience: workExperience,
        cv: cvFile!,
      };

      await candidateService.createCandidate(dataToSubmit);
      onSuccess();
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to add candidate';
      setError(errorMessage);

      if (err.response?.data?.errors) {
        const validationErrors: Record<string, string> = {};
        err.response.data.errors.forEach((error: any) => {
          validationErrors[error.path || error.param] = error.msg;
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
        {/* Basic Information */}
        <h3>Basic Information</h3>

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
          <label htmlFor="phone">
            Phone (E.164 format) <span className="required">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className={fieldErrors.phone ? 'error' : ''}
            placeholder="+14155552671"
          />
          {fieldErrors.phone && (
            <span className="error-message">{fieldErrors.phone}</span>
          )}
          <small className="help-text">
            Format: +[country code][number] (e.g., +14155552671)
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="address">
            Address <span className="required">*</span>
          </label>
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
          <label htmlFor="cv">
            CV (PDF or Word) <span className="required">*</span>
          </label>
          <input
            type="file"
            id="cv"
            name="cv"
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
            className={fieldErrors.cv ? 'error' : ''}
          />
          {fieldErrors.cv && <span className="error-message">{fieldErrors.cv}</span>}
          <small className="help-text">Max file size: 5MB</small>
        </div>

        {/* Education Section */}
        <div className="section-header">
          <h3>
            Education <span className="required">*</span>
          </h3>
          <button type="button" className="btn-add-entry" onClick={addEducation}>
            + Add Education
          </button>
        </div>

        {education.map((edu, index) => (
          <div key={index} className="entry-card">
            <div className="entry-header">
              <h4>Education #{index + 1}</h4>
              {education.length > 1 && (
                <button
                  type="button"
                  className="btn-remove-entry"
                  onClick={() => removeEducation(index)}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  Institution <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) =>
                    handleEducationChange(index, 'institution', e.target.value)
                  }
                  className={
                    fieldErrors[`education.${index}.institution`] ? 'error' : ''
                  }
                />
                {fieldErrors[`education.${index}.institution`] && (
                  <span className="error-message">
                    {fieldErrors[`education.${index}.institution`]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Degree <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                  className={fieldErrors[`education.${index}.degree`] ? 'error' : ''}
                />
                {fieldErrors[`education.${index}.degree`] && (
                  <span className="error-message">
                    {fieldErrors[`education.${index}.degree`]}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>
                Field of Study <span className="required">*</span>
              </label>
              <input
                type="text"
                value={edu.fieldOfStudy}
                onChange={(e) =>
                  handleEducationChange(index, 'fieldOfStudy', e.target.value)
                }
                className={
                  fieldErrors[`education.${index}.fieldOfStudy`] ? 'error' : ''
                }
              />
              {fieldErrors[`education.${index}.fieldOfStudy`] && (
                <span className="error-message">
                  {fieldErrors[`education.${index}.fieldOfStudy`]}
                </span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  Start Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  value={edu.startDate}
                  onChange={(e) =>
                    handleEducationChange(index, 'startDate', e.target.value)
                  }
                  className={fieldErrors[`education.${index}.startDate`] ? 'error' : ''}
                />
                {fieldErrors[`education.${index}.startDate`] && (
                  <span className="error-message">
                    {fieldErrors[`education.${index}.startDate`]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>
                  End Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  value={edu.endDate}
                  onChange={(e) => handleEducationChange(index, 'endDate', e.target.value)}
                  className={fieldErrors[`education.${index}.endDate`] ? 'error' : ''}
                />
                {fieldErrors[`education.${index}.endDate`] && (
                  <span className="error-message">
                    {fieldErrors[`education.${index}.endDate`]}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Work Experience Section */}
        <div className="section-header">
          <h3>
            Work Experience <span className="required">*</span>
          </h3>
          <button type="button" className="btn-add-entry" onClick={addWorkExperience}>
            + Add Work Experience
          </button>
        </div>

        {workExperience.map((exp, index) => (
          <div key={index} className="entry-card">
            <div className="entry-header">
              <h4>Work Experience #{index + 1}</h4>
              {workExperience.length > 1 && (
                <button
                  type="button"
                  className="btn-remove-entry"
                  onClick={() => removeWorkExperience(index)}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  Company <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) =>
                    handleWorkExperienceChange(index, 'company', e.target.value)
                  }
                  className={
                    fieldErrors[`workExperience.${index}.company`] ? 'error' : ''
                  }
                />
                {fieldErrors[`workExperience.${index}.company`] && (
                  <span className="error-message">
                    {fieldErrors[`workExperience.${index}.company`]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>
                  Position <span className="required">*</span>
                </label>
                <input
                  type="text"
                  value={exp.position}
                  onChange={(e) =>
                    handleWorkExperienceChange(index, 'position', e.target.value)
                  }
                  className={
                    fieldErrors[`workExperience.${index}.position`] ? 'error' : ''
                  }
                />
                {fieldErrors[`workExperience.${index}.position`] && (
                  <span className="error-message">
                    {fieldErrors[`workExperience.${index}.position`]}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>
                Description <span className="required">*</span>
              </label>
              <textarea
                value={exp.description}
                onChange={(e) =>
                  handleWorkExperienceChange(index, 'description', e.target.value)
                }
                rows={3}
                className={
                  fieldErrors[`workExperience.${index}.description`] ? 'error' : ''
                }
              />
              {fieldErrors[`workExperience.${index}.description`] && (
                <span className="error-message">
                  {fieldErrors[`workExperience.${index}.description`]}
                </span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  Start Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  value={exp.startDate}
                  onChange={(e) =>
                    handleWorkExperienceChange(index, 'startDate', e.target.value)
                  }
                  className={
                    fieldErrors[`workExperience.${index}.startDate`] ? 'error' : ''
                  }
                />
                {fieldErrors[`workExperience.${index}.startDate`] && (
                  <span className="error-message">
                    {fieldErrors[`workExperience.${index}.startDate`]}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label>End Date {!exp.current && <span className="required">*</span>}</label>
                <input
                  type="date"
                  value={exp.endDate}
                  onChange={(e) =>
                    handleWorkExperienceChange(index, 'endDate', e.target.value)
                  }
                  disabled={exp.current}
                  className={
                    fieldErrors[`workExperience.${index}.endDate`] ? 'error' : ''
                  }
                />
                {fieldErrors[`workExperience.${index}.endDate`] && (
                  <span className="error-message">
                    {fieldErrors[`workExperience.${index}.endDate`]}
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={exp.current}
                  onChange={(e) =>
                    handleWorkExperienceChange(index, 'current', e.target.checked)
                  }
                />
                Current position
              </label>
            </div>
          </div>
        ))}

        {/* Form Actions */}
        <div className="form-actions">
          <button type="button" className="btn-cancel" onClick={onCancel} disabled={loading}>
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
