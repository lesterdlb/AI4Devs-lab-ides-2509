import { plainToClass } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';
import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { HTTP_STATUS } from '../constants/config';

type ClassType<T> = new (...args: any[]) => T;

interface FormattedError {
  field: string;
  messages: string[];
}

/**
 * Recursively extract validation errors including nested object/array errors
 */
function formatValidationErrors(
  errors: ValidationError[],
  parentPath: string = '',
): FormattedError[] {
  const formatted: FormattedError[] = [];

  for (const error of errors) {
    const propertyPath = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;

    // Handle direct constraint violations
    if (error.constraints) {
      formatted.push({
        field: propertyPath,
        messages: Object.values(error.constraints),
      });
    }

    // Handle nested validation errors (for arrays/objects)
    if (error.children && error.children.length > 0) {
      const childErrors = formatValidationErrors(error.children, propertyPath);
      formatted.push(...childErrors);
    }
  }

  return formatted;
}

/**
 * Clean up uploaded file if present
 */
function cleanupUploadedFile(req: Request): void {
  if (req.file && fs.existsSync(req.file.path)) {
    try {
      fs.unlinkSync(req.file.path);
    } catch (err) {
      console.error('Failed to delete uploaded file:', err);
    }
  }
}

export function validateDTO<T extends object>(dtoClass: ClassType<T>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Transform plain object to class instance
      const dtoInstance = plainToClass(dtoClass, req.body, {
        enableImplicitConversion: true,
      });

      // Validate the instance
      const errors: ValidationError[] = await validate(dtoInstance, {
        whitelist: true,
        forbidNonWhitelisted: false,
        skipMissingProperties: false,
      });

      if (errors.length > 0) {
        // Clean up uploaded file if validation fails
        cleanupUploadedFile(req);

        const formattedErrors = formatValidationErrors(errors);

        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          errors: formattedErrors,
        });
      }

      // Replace req.body with validated instance
      req.body = dtoInstance;
      next();
    } catch (error) {
      // Clean up uploaded file on any error
      cleanupUploadedFile(req);
      next(error);
    }
  };
}
