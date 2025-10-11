import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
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

      // Check if CV file is provided
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'CV file is required',
        });
      }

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

      // Store relative path instead of absolute path
      const relativePath = path.relative(process.cwd(), req.file.path);

      const candidate = await candidateService.createCandidate(
        candidateData,
        relativePath,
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

      // Extract only allowed fields from request body
      const updateData: UpdateCandidateDTO = {};
      if (req.body.firstName) updateData.firstName = req.body.firstName;
      if (req.body.lastName) updateData.lastName = req.body.lastName;
      if (req.body.email) updateData.email = req.body.email;
      if (req.body.phone) updateData.phone = req.body.phone;
      if (req.body.address) updateData.address = req.body.address;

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
        // Delete old CV file if it exists
        if (existingCandidate.cvFilePath) {
          const oldFilePath = path.join(
            process.cwd(),
            existingCandidate.cvFilePath,
          );
          if (fs.existsSync(oldFilePath)) {
            fs.unlinkSync(oldFilePath);
          }
        }
        // Store relative path instead of absolute path
        updateData.cvFilePath = path.relative(process.cwd(), req.file.path);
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

      // Delete CV file if it exists
      if (existingCandidate.cvFilePath) {
        const filePath = path.join(process.cwd(), existingCandidate.cvFilePath);
        console.log('Deleting file:', filePath);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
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
