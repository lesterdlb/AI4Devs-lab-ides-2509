import { Router } from 'express';
import { CandidateController } from '../controllers/candidate.controller';
import { uploadCV } from '../middleware/upload.middleware';
import {
  validateCandidate,
  validateUpdateCandidate,
  validateCandidateId,
  handleValidationErrors,
} from '../middleware/validation.middleware';

const router = Router();
const candidateController = new CandidateController();

/**
 * @route   GET /api/candidates
 * @desc    Get all candidates
 * @access  Public
 */
router.get(
  '/',
  candidateController.getAllCandidates.bind(candidateController)
);

/**
 * @route   GET /api/candidates/:id
 * @desc    Get candidate by ID
 * @access  Public
 */
router.get(
  '/:id',
  validateCandidateId,
  handleValidationErrors,
  candidateController.getCandidateById.bind(candidateController)
);

/**
 * @route   POST /api/candidates
 * @desc    Create new candidate
 * @access  Public
 */
router.post(
  '/',
  uploadCV.single('cv'),
  validateCandidate,
  handleValidationErrors,
  candidateController.createCandidate.bind(candidateController)
);

/**
 * @route   PUT /api/candidates/:id
 * @desc    Update candidate
 * @access  Public
 */
router.put(
  '/:id',
  validateCandidateId,
  uploadCV.single('cv'),
  validateUpdateCandidate,
  handleValidationErrors,
  candidateController.updateCandidate.bind(candidateController)
);

/**
 * @route   DELETE /api/candidates/:id
 * @desc    Delete candidate
 * @access  Public
 */
router.delete(
  '/:id',
  validateCandidateId,
  handleValidationErrors,
  candidateController.deleteCandidate.bind(candidateController)
);

export default router;
