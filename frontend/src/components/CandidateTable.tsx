import React from 'react';
import { Candidate } from '../types/candidate.types';

interface CandidateTableProps {
  candidates: Candidate[];
  onDelete: (id: number) => void;
}

const CandidateTable: React.FC<CandidateTableProps> = ({ candidates, onDelete }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (candidates.length === 0) {
    return (
      <div className="card shadow-sm">
        <div className="card-body text-center py-5">
          <i className="bi bi-inbox display-1 text-muted mb-3"></i>
          <h5 className="text-muted">No candidates found</h5>
          <p className="text-muted mb-0">Add your first candidate to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col" className="fw-semibold">Name</th>
                <th scope="col" className="fw-semibold">Email</th>
                <th scope="col" className="fw-semibold">Phone</th>
                <th scope="col" className="fw-semibold text-center">Education</th>
                <th scope="col" className="fw-semibold text-center">Experience</th>
                <th scope="col" className="fw-semibold text-center">CV</th>
                <th scope="col" className="fw-semibold">Added</th>
                <th scope="col" className="fw-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate) => (
                <tr key={candidate.id}>
                  <td>
                    <div className="fw-bold text-dark">
                      {candidate.firstName} {candidate.lastName}
                    </div>
                  </td>
                  <td>
                    <a href={`mailto:${candidate.email}`} className="text-decoration-none">
                      {candidate.email}
                    </a>
                  </td>
                  <td>
                    <a href={`tel:${candidate.phone}`} className="text-decoration-none">
                      {candidate.phone}
                    </a>
                  </td>
                  <td className="text-center">
                    <span className="badge bg-info rounded-pill">
                      {candidate.education.length}
                    </span>
                  </td>
                  <td className="text-center">
                    <span className="badge bg-primary rounded-pill">
                      {candidate.workExperience.length}
                    </span>
                  </td>
                  <td className="text-center">
                    {candidate.cvFilePath ? (
                      <a
                        href={`${process.env.REACT_APP_API_URL?.replace('/api', '') || 'http://localhost:3010'}/${candidate.cvFilePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-primary"
                      >
                        <i className="bi bi-file-earmark-pdf me-1"></i>
                        View
                      </a>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    <small className="text-muted">{formatDate(candidate.createdAt)}</small>
                  </td>
                  <td className="text-center">
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => onDelete(candidate.id)}
                      title="Delete candidate"
                    >
                      <i className="bi bi-trash me-1"></i>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CandidateTable;
