import React from 'react';
import { Candidate } from '../types/candidate.types';
import './CandidateTable.css';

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
      <div className="empty-state">
        <p>No candidates found. Add your first candidate to get started!</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="candidate-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Education</th>
            <th>Experience</th>
            <th>CV</th>
            <th>Added</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr key={candidate.id}>
              <td>
                <strong>
                  {candidate.firstName} {candidate.lastName}
                </strong>
              </td>
              <td>{candidate.email}</td>
              <td>{candidate.phone || '-'}</td>
              <td>{candidate.education.length || 0}</td>
              <td>{candidate.workExperience.length || 0}</td>
              <td>
                {candidate.cvFilePath ? (
                  <a
                    href={`http://localhost:3010/${candidate.cvFilePath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cv-link"
                  >
                    View CV
                  </a>
                ) : (
                  '-'
                )}
              </td>
              <td>{formatDate(candidate.createdAt)}</td>
              <td>
                <button
                  className="btn-delete"
                  onClick={() => onDelete(candidate.id)}
                  title="Delete candidate"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CandidateTable;
