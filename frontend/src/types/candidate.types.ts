export interface Candidate {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  cvFilePath: string;
  createdAt: string;
  updatedAt: string;
  education: Education[];
  workExperience: WorkExperience[];
}

export interface Education {
  id: number;
  candidateId: number;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
}

export interface WorkExperience {
  id: number;
  candidateId: number;
  company: string;
  position: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  current: boolean;
}

export interface EducationEntry {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
}

export interface WorkExperienceEntry {
  company: string;
  position: string;
  description: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface CreateCandidateData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: EducationEntry[];
  workExperience: WorkExperienceEntry[];
  cv: File;
}
