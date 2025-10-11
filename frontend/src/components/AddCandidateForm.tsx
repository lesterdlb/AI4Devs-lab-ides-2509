import React, { useState } from 'react';
import { candidateService } from '../services/candidate.service';
import {
  CreateCandidateData,
  EducationEntry,
  WorkExperienceEntry,
} from '../types/candidate.types';

interface AddCandidateFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const AddCandidateForm: React.FC<AddCandidateFormProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [education, setEducation] = useState<EducationEntry[]>([
    { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '' },
  ]);

  const [workExperience, setWorkExperience] = useState<WorkExperienceEntry[]>([
    { company: '', position: '', description: '', startDate: '', endDate: '', current: false },
  ]);

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleEducationChange = (index: number, field: keyof EducationEntry, value: string) => {
    const newEducation = [...education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setEducation(newEducation);
  };

  const addEducation = () => {
    setEducation([
      ...education,
      { institution: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '' },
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
  };

  const addWorkExperience = () => {
    setWorkExperience([
      ...workExperience,
      { company: '', position: '', description: '', startDate: '', endDate: '', current: false },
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
        setFieldErrors((prev) => ({ ...prev, cv: 'Only PDF and Word documents are allowed' }));
        setCvFile(null);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setFieldErrors((prev) => ({ ...prev, cv: 'File size must be less than 5MB' }));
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

    if (!formData.firstName.trim() || formData.firstName.trim().length < 2)
      errors.firstName = 'First name required (min 2 characters)';
    if (!formData.lastName.trim() || formData.lastName.trim().length < 2)
      errors.lastName = 'Last name required (min 2 characters)';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errors.email = 'Valid email is required';
    if (!formData.phone.trim() || !/^\+?[1-9]\d{1,14}$/.test(formData.phone))
      errors.phone = 'Phone in E.164 format required (e.g., +14155552671)';
    if (!formData.address.trim() || formData.address.trim().length < 5)
      errors.address = 'Address required (min 5 characters)';
    if (!cvFile) errors.cv = 'CV file is required';

    education.forEach((edu, i) => {
      if (!edu.institution.trim()) errors[`education.${i}.institution`] = 'Required';
      if (!edu.degree.trim()) errors[`education.${i}.degree`] = 'Required';
      if (!edu.fieldOfStudy.trim()) errors[`education.${i}.fieldOfStudy`] = 'Required';
      if (!edu.startDate) errors[`education.${i}.startDate`] = 'Required';
      if (!edu.endDate) errors[`education.${i}.endDate`] = 'Required';
    });

    workExperience.forEach((exp, i) => {
      if (!exp.company.trim()) errors[`workExperience.${i}.company`] = 'Required';
      if (!exp.position.trim()) errors[`workExperience.${i}.position`] = 'Required';
      if (!exp.description.trim()) errors[`workExperience.${i}.description`] = 'Required';
      if (!exp.startDate) errors[`workExperience.${i}.startDate`] = 'Required';
      if (!exp.current && !exp.endDate) errors[`workExperience.${i}.endDate`] = 'Required or check Current';
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) {
      setError('Please fix all validation errors');
      return;
    }

    try {
      setLoading(true);
      const dataToSubmit: CreateCandidateData = {
        ...formData,
        education,
        workExperience,
        cv: cvFile!,
      };
      await candidateService.createCandidate(dataToSubmit);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add candidate');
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
    <div className="card shadow-sm">
      <div className="card-body p-4">
        <h2 className="card-title mb-4">Add New Candidate</h2>

        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Basic Information */}
          <h5 className="border-bottom pb-2 mb-3">Basic Information</h5>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label htmlFor="firstName" className="form-label">
                First Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${fieldErrors.firstName ? 'is-invalid' : ''}`}
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
              />
              {fieldErrors.firstName && <div className="invalid-feedback">{fieldErrors.firstName}</div>}
            </div>

            <div className="col-md-6">
              <label htmlFor="lastName" className="form-label">
                Last Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${fieldErrors.lastName ? 'is-invalid' : ''}`}
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
              />
              {fieldErrors.lastName && <div className="invalid-feedback">{fieldErrors.lastName}</div>}
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email <span className="text-danger">*</span>
            </label>
            <input
              type="email"
              className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
            />
            {fieldErrors.email && <div className="invalid-feedback">{fieldErrors.email}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="phone" className="form-label">
              Phone (E.164 format) <span className="text-danger">*</span>
            </label>
            <input
              type="tel"
              className={`form-control ${fieldErrors.phone ? 'is-invalid' : ''}`}
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+14155552671"
            />
            {fieldErrors.phone && <div className="invalid-feedback">{fieldErrors.phone}</div>}
            <div className="form-text">Format: +[country code][number]</div>
          </div>

          <div className="mb-3">
            <label htmlFor="address" className="form-label">
              Address <span className="text-danger">*</span>
            </label>
            <textarea
              className={`form-control ${fieldErrors.address ? 'is-invalid' : ''}`}
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
            />
            {fieldErrors.address && <div className="invalid-feedback">{fieldErrors.address}</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="cv" className="form-label">
              CV (PDF or Word) <span className="text-danger">*</span>
            </label>
            <input
              type="file"
              className={`form-control ${fieldErrors.cv ? 'is-invalid' : ''}`}
              id="cv"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
            />
            {fieldErrors.cv && <div className="invalid-feedback">{fieldErrors.cv}</div>}
            <div className="form-text">Max file size: 5MB</div>
          </div>

          {/* Education */}
          <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
            <h5 className="mb-0">
              Education <span className="text-danger">*</span>
            </h5>
            <button type="button" className="btn btn-success btn-sm" onClick={addEducation}>
              <i className="bi bi-plus-circle"></i> Add Education
            </button>
          </div>

          {education.map((edu, index) => (
            <div key={index} className="card mb-3 bg-light">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="mb-0">Education #{index + 1}</h6>
                  {education.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeEducation(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">
                      Institution <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${
                        fieldErrors[`education.${index}.institution`] ? 'is-invalid' : ''
                      }`}
                      value={edu.institution}
                      onChange={(e) => handleEducationChange(index, 'institution', e.target.value)}
                    />
                    {fieldErrors[`education.${index}.institution`] && (
                      <div className="invalid-feedback">{fieldErrors[`education.${index}.institution`]}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Degree <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${
                        fieldErrors[`education.${index}.degree`] ? 'is-invalid' : ''
                      }`}
                      value={edu.degree}
                      onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                    />
                    {fieldErrors[`education.${index}.degree`] && (
                      <div className="invalid-feedback">{fieldErrors[`education.${index}.degree`]}</div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label">
                      Field of Study <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${
                        fieldErrors[`education.${index}.fieldOfStudy`] ? 'is-invalid' : ''
                      }`}
                      value={edu.fieldOfStudy}
                      onChange={(e) => handleEducationChange(index, 'fieldOfStudy', e.target.value)}
                    />
                    {fieldErrors[`education.${index}.fieldOfStudy`] && (
                      <div className="invalid-feedback">{fieldErrors[`education.${index}.fieldOfStudy`]}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Start Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-sm ${
                        fieldErrors[`education.${index}.startDate`] ? 'is-invalid' : ''
                      }`}
                      value={edu.startDate}
                      onChange={(e) => handleEducationChange(index, 'startDate', e.target.value)}
                    />
                    {fieldErrors[`education.${index}.startDate`] && (
                      <div className="invalid-feedback">{fieldErrors[`education.${index}.startDate`]}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      End Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-sm ${
                        fieldErrors[`education.${index}.endDate`] ? 'is-invalid' : ''
                      }`}
                      value={edu.endDate}
                      onChange={(e) => handleEducationChange(index, 'endDate', e.target.value)}
                    />
                    {fieldErrors[`education.${index}.endDate`] && (
                      <div className="invalid-feedback">{fieldErrors[`education.${index}.endDate`]}</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Work Experience */}
          <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
            <h5 className="mb-0">
              Work Experience <span className="text-danger">*</span>
            </h5>
            <button type="button" className="btn btn-success btn-sm" onClick={addWorkExperience}>
              <i className="bi bi-plus-circle"></i> Add Work Experience
            </button>
          </div>

          {workExperience.map((exp, index) => (
            <div key={index} className="card mb-3 bg-light">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="mb-0">Work Experience #{index + 1}</h6>
                  {workExperience.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeWorkExperience(index)}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">
                      Company <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${
                        fieldErrors[`workExperience.${index}.company`] ? 'is-invalid' : ''
                      }`}
                      value={exp.company}
                      onChange={(e) => handleWorkExperienceChange(index, 'company', e.target.value)}
                    />
                    {fieldErrors[`workExperience.${index}.company`] && (
                      <div className="invalid-feedback">{fieldErrors[`workExperience.${index}.company`]}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Position <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-sm ${
                        fieldErrors[`workExperience.${index}.position`] ? 'is-invalid' : ''
                      }`}
                      value={exp.position}
                      onChange={(e) => handleWorkExperienceChange(index, 'position', e.target.value)}
                    />
                    {fieldErrors[`workExperience.${index}.position`] && (
                      <div className="invalid-feedback">{fieldErrors[`workExperience.${index}.position`]}</div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label">
                      Description <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className={`form-control form-control-sm ${
                        fieldErrors[`workExperience.${index}.description`] ? 'is-invalid' : ''
                      }`}
                      value={exp.description}
                      onChange={(e) => handleWorkExperienceChange(index, 'description', e.target.value)}
                      rows={2}
                    />
                    {fieldErrors[`workExperience.${index}.description`] && (
                      <div className="invalid-feedback">{fieldErrors[`workExperience.${index}.description`]}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Start Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-sm ${
                        fieldErrors[`workExperience.${index}.startDate`] ? 'is-invalid' : ''
                      }`}
                      value={exp.startDate}
                      onChange={(e) => handleWorkExperienceChange(index, 'startDate', e.target.value)}
                    />
                    {fieldErrors[`workExperience.${index}.startDate`] && (
                      <div className="invalid-feedback">{fieldErrors[`workExperience.${index}.startDate`]}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      End Date {!exp.current && <span className="text-danger">*</span>}
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-sm ${
                        fieldErrors[`workExperience.${index}.endDate`] ? 'is-invalid' : ''
                      }`}
                      value={exp.endDate}
                      onChange={(e) => handleWorkExperienceChange(index, 'endDate', e.target.value)}
                      disabled={exp.current}
                    />
                    {fieldErrors[`workExperience.${index}.endDate`] && (
                      <div className="invalid-feedback">{fieldErrors[`workExperience.${index}.endDate`]}</div>
                    )}
                  </div>

                  <div className="col-12">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`current-${index}`}
                        checked={exp.current}
                        onChange={(e) => handleWorkExperienceChange(index, 'current', e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor={`current-${index}`}>
                        Current position
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Form Actions */}
          <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
            <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Adding...
                </>
              ) : (
                'Add Candidate'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCandidateForm;
