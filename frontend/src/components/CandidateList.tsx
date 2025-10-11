import React, { useState, useEffect } from 'react';
import { candidateService } from '../services/candidate.service';
import { Candidate } from '../types/candidate.types';
import CandidateTable from './CandidateTable';
import AddCandidateForm from './AddCandidateForm';

const CandidateList: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await candidateService.getAllCandidates();
      setCandidates(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch candidates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleAddCandidate = () => {
    setShowAddForm(true);
    setSuccessMessage(null);
  };

  const handleCandidateAdded = () => {
    setShowAddForm(false);
    setSuccessMessage('Candidate added successfully!');
    fetchCandidates();
    setTimeout(() => setSuccessMessage(null), 5000);
  };

  const handleCancelAdd = () => {
    setShowAddForm(false);
  };

  const handleDeleteCandidate = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this candidate?')) {
      return;
    }

    try {
      await candidateService.deleteCandidate(id);
      setSuccessMessage('Candidate deleted successfully!');
      fetchCandidates();
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete candidate');
    }
  };

  if (loading) {
    return (
      <div className="container py-5">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <span className="ms-3 fs-5">Loading candidates...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="display-5 fw-bold mb-0">Candidate Management</h1>
        {!showAddForm && (
          <button className="btn btn-success btn-lg" onClick={handleAddCandidate}>
            <i className="bi bi-plus-circle me-2"></i>
            Add Candidate
          </button>
        )}
      </div>

      {successMessage && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <i className="bi bi-check-circle-fill me-2"></i>
          {successMessage}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccessMessage(null)}
            aria-label="Close"
          ></button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError(null)}
            aria-label="Close"
          ></button>
        </div>
      )}

      {showAddForm ? (
        <AddCandidateForm onSuccess={handleCandidateAdded} onCancel={handleCancelAdd} />
      ) : (
        <CandidateTable candidates={candidates} onDelete={handleDeleteCandidate} />
      )}
    </div>
  );
};

export default CandidateList;
