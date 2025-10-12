import 'reflect-metadata';
import { Request, Response, NextFunction } from 'express';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import candidateRoutes from './routes/candidate.routes';
import { swaggerSpec } from './config/swagger.config';
import { CONFIG, HTTP_STATUS } from './constants/config';

dotenv.config();

export const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(CONFIG.FILE_UPLOAD.UPLOAD_DIR));

// Swagger UI - Main page
app.use('/swagger', swaggerUi.serve);
app.get(
  '/swagger',
  swaggerUi.setup(swaggerSpec, {
    customCss: CONFIG.SWAGGER.CUSTOM_CSS,
    customSiteTitle: CONFIG.SWAGGER.TITLE,
  }),
);

// API Routes
app.use('/api/candidates', candidateRoutes);

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);

  // Handle Multer file upload errors
  if (err.message === 'Only PDF and Word documents are allowed') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: err.message,
    });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `File size exceeds ${CONFIG.FILE_UPLOAD.MAX_SIZE / (1024 * 1024)}MB limit`,
    });
  }

  // Handle custom AppError instances
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Handle unexpected errors
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: 'Internal server error',
    ...(CONFIG.NODE_ENV === 'development' && { error: err.message }),
  });
});

app.listen(CONFIG.PORT, () => {
  console.log(`Server is running at http://localhost:${CONFIG.PORT}`);
});
