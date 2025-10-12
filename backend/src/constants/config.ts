export const CONFIG = {
  PORT: process.env.PORT ? parseInt(process.env.PORT) : 3010,
  NODE_ENV: process.env.NODE_ENV || 'development',

  FILE_UPLOAD: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ['.pdf', '.doc', '.docx'],
    UPLOAD_DIR: 'uploads',
  },

  SWAGGER: {
    TITLE: 'LTI API Documentation',
    CUSTOM_CSS: '.swagger-ui .topbar { display: none }',
  },
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};
