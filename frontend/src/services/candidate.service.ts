import api from './api';
import { Candidate, CreateCandidateData } from '../types/candidate.types';

export const candidateService = {
  async getAllCandidates(): Promise<Candidate[]> {
    const response = await api.get<{ success: boolean; data: Candidate[] }>('/candidates');
    return response.data.data;
  },

  async getCandidateById(id: number): Promise<Candidate> {
    const response = await api.get<{ success: boolean; data: Candidate }>(`/candidates/${id}`);
    return response.data.data;
  },

  async createCandidate(data: CreateCandidateData): Promise<Candidate> {
    const formData = new FormData();

    formData.append('firstName', data.firstName);
    formData.append('lastName', data.lastName);
    formData.append('email', data.email);

    if (data.phone) formData.append('phone', data.phone);
    if (data.address) formData.append('address', data.address);

    if (data.education && data.education.length > 0) {
      formData.append('education', JSON.stringify(data.education));
    }

    if (data.workExperience && data.workExperience.length > 0) {
      formData.append('workExperience', JSON.stringify(data.workExperience));
    }

    if (data.cv) {
      formData.append('cv', data.cv);
    }

    const response = await api.post<{ success: boolean; data: Candidate }>(
      '/candidates',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data.data;
  },

  async updateCandidate(id: number, data: Partial<CreateCandidateData>): Promise<Candidate> {
    const formData = new FormData();

    if (data.firstName) formData.append('firstName', data.firstName);
    if (data.lastName) formData.append('lastName', data.lastName);
    if (data.email) formData.append('email', data.email);
    if (data.phone) formData.append('phone', data.phone);
    if (data.address) formData.append('address', data.address);
    if (data.cv) formData.append('cv', data.cv);

    const response = await api.put<{ success: boolean; data: Candidate }>(
      `/candidates/${id}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data.data;
  },

  async deleteCandidate(id: number): Promise<void> {
    await api.delete(`/candidates/${id}`);
  },
};
