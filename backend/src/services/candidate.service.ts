import { PrismaClient } from '@prisma/client';
import {
  CreateCandidateDTO,
  UpdateCandidateDTO,
} from '../types/candidate.types';

const prisma = new PrismaClient();

export class CandidateService {
  async getAllCandidates() {
    return await prisma.candidate.findMany({
      include: {
        education: true,
        workExperience: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getCandidateById(id: number) {
    return await prisma.candidate.findUnique({
      where: { id },
      include: {
        education: true,
        workExperience: true,
      },
    });
  }

  async createCandidate(data: CreateCandidateDTO, cvFilePath?: string) {
    const { education, workExperience, ...candidateData } = data;

    return await prisma.candidate.create({
      data: {
        ...candidateData,
        cvFilePath: cvFilePath || null,
        education: education
          ? {
              create: education.map((edu) => ({
                institution: edu.institution,
                degree: edu.degree,
                fieldOfStudy: edu.fieldOfStudy || null,
                startDate: edu.startDate ? new Date(edu.startDate) : null,
                endDate: edu.endDate ? new Date(edu.endDate) : null,
              })),
            }
          : undefined,
        workExperience: workExperience
          ? {
              create: workExperience.map((exp) => ({
                company: exp.company,
                position: exp.position,
                description: exp.description || null,
                startDate: exp.startDate ? new Date(exp.startDate) : null,
                endDate: exp.endDate ? new Date(exp.endDate) : null,
                current: exp.current || false,
              })),
            }
          : undefined,
      },
      include: {
        education: true,
        workExperience: true,
      },
    });
  }

  async updateCandidate(id: number, data: UpdateCandidateDTO) {
    return await prisma.candidate.update({
      where: { id },
      data: {
        ...data,
      },
      include: {
        education: true,
        workExperience: true,
      },
    });
  }

  async deleteCandidate(id: number) {
    return await prisma.candidate.delete({
      where: { id },
    });
  }

  async checkEmailExists(email: string, excludeId?: number) {
    const candidate = await prisma.candidate.findUnique({
      where: { email },
    });

    if (!candidate) return false;
    if (excludeId && candidate.id === excludeId) return false;
    return true;
  }
}
