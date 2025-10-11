import React, { useState, useEffect } from 'react';
import { candidateService } from '../services/candidate.service';
import { Candidate } from '../types/candidate.types';
import CandidateTable from './CandidateTable';
import AddCandidateForm from './AddCandidateForm';
import './CandidateList.css';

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
    return <div className="loading">Loading candidates...</div>;
  }

  return (
    <div className="candidate-list-container">
      <div className="header">
        <h1>Candidate Management</h1>
        {!showAddForm && (
          <button className="btn-add" onClick={handleAddCandidate}>
            + Add Candidate
          </button>
        )}
      </div>

      {successMessage && (
        <div className="alert alert-success">{successMessage}</div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      {showAddForm ? (
        <AddCandidateForm
          onSuccess={handleCandidateAdded}
          onCancel={handleCancelAdd}
        />
      ) : (
        <CandidateTable
          candidates={candidates}
          onDelete={handleDeleteCandidate}
        />
      )}
    </div>
  );
};

export default CandidateList;
