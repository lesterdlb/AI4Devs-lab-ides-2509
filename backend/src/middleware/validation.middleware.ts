import { param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { HTTP_STATUS } from '../constants/config';

// Keep ID validation using express-validator since it validates path params
export const validateCandidateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Candidate ID must be a positive integer'),
];

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      errors: errors.array(),
    });
  }
  next();
};
