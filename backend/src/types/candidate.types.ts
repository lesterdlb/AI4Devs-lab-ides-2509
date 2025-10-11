export interface CreateCandidateDTO {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education?: EducationDTO[];
  workExperience?: WorkExperienceDTO[];
}

export interface UpdateCandidateDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
  cvFilePath?: string;
}

export interface EducationDTO {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface WorkExperienceDTO {
  company: string;
  position: string;
  description?: string;
  startDate?: Date;
  endDate?: Date;
  current?: boolean;
}
