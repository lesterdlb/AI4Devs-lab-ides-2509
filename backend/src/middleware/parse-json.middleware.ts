import { Request, Response, NextFunction } from 'express';

export const parseJsonFields = (fields: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    for (const field of fields) {
      if (req.body[field]) {
        try {
          if (typeof req.body[field] === 'string') {
            req.body[field] = JSON.parse(req.body[field]);
          }
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: `Invalid JSON format for field: ${field}`,
          });
        }
      }
    }

    next();
  };
};
