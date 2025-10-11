import { Request, Response, NextFunction } from 'express';
import { CandidateService } from '../services/candidate.service';
import {
  CreateCandidateDTO,
  UpdateCandidateDTO,
} from '../types/candidate.types';

const candidateService = new CandidateService();

export class CandidateController {
  async getAllCandidates(req: Request, res: Response, next: NextFunction) {
    try {
      const candidates = await candidateService.getAllCandidates();
      res.json({
        success: true,
        data: candidates,
      });
    } catch (error) {
      next(error);
    }
  }

  async getCandidateById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const candidate = await candidateService.getCandidateById(id);

      if (!candidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found',
        });
      }

      res.json({
        success: true,
        data: candidate,
      });
    } catch (error) {
      next(error);
    }
  }

  async createCandidate(req: Request, res: Response, next: NextFunction) {
    try {
      const candidateData: CreateCandidateDTO = req.body;

      // Check if email already exists
      const emailExists = await candidateService.checkEmailExists(
        candidateData.email,
      );
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered',
        });
      }

      console.log('Request Body:', candidateData);
      const cvFilePath = req.file ? req.file.path : undefined;
      console.log('CV File Path:', cvFilePath);
      const candidate = await candidateService.createCandidate(
        candidateData,
        cvFilePath,
      );

      res.status(201).json({
        success: true,
        message: 'Candidate created successfully',
        data: candidate,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateCandidate(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);
      const updateData: UpdateCandidateDTO = req.body;

      // Check if candidate exists
      const existingCandidate = await candidateService.getCandidateById(id);
      if (!existingCandidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found',
        });
      }

      // Check if email is being changed and if it already exists
      if (updateData.email) {
        const emailExists = await candidateService.checkEmailExists(
          updateData.email,
          id,
        );
        if (emailExists) {
          return res.status(400).json({
            success: false,
            message: 'Email already registered',
          });
        }
      }

      // Handle CV file update if provided
      if (req.file) {
        updateData.cvFilePath = req.file.path;
      }

      const candidate = await candidateService.updateCandidate(id, updateData);

      res.json({
        success: true,
        message: 'Candidate updated successfully',
        data: candidate,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteCandidate(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id);

      // Check if candidate exists
      const existingCandidate = await candidateService.getCandidateById(id);
      if (!existingCandidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found',
        });
      }

      await candidateService.deleteCandidate(id);

      res.json({
        success: true,
        message: 'Candidate deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
