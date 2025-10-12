import swaggerJsdoc from 'swagger-jsdoc';
import { validationMetadatasToSchemas } from 'class-validator-jsonschema';
import { getMetadataStorage } from 'class-validator';

// Import all DTOs to ensure they are loaded for schema generation
import '../dto/candidate.dto';
import '../dto/candidate-response.dto';
import '../dto/response.dto';

// Auto-generate schemas from class-validator decorators
const schemas = validationMetadatasToSchemas({
  classValidatorMetadataStorage: getMetadataStorage(),
  refPointerPrefix: '#/components/schemas/',
});

// Only keep multipart/form-data specific schemas manual
// After parseJsonFields middleware, they become the DTO arrays
const multipartSchemas = {
  CreateCandidateRequest: {
    type: 'object',
    required: ['firstName', 'lastName', 'email', 'phone', 'address', 'cv'],
    properties: {
      firstName: {
        type: 'string',
        minLength: 2,
        maxLength: 50,
        description: 'First name (required)',
        example: 'John',
      },
      lastName: {
        type: 'string',
        minLength: 2,
        maxLength: 50,
        description: 'Last name (required)',
        example: 'Doe',
      },
      email: {
        type: 'string',
        format: 'email',
        description: 'Email address (required)',
        example: 'john.doe@example.com',
      },
      phone: {
        type: 'string',
        pattern: '^\\+?[1-9]\\d{1,14}$',
        description:
          'Phone number in E.164 format (required). Must start with + followed by country code and number, 1-15 digits total.',
        example: '+14155552671',
      },
      address: {
        type: 'string',
        minLength: 5,
        maxLength: 200,
        description: 'Physical address (required)',
        example: '123 Main St, New York, NY 10001',
      },
      education: {
        type: 'string',
        description:
          'JSON string of education array (optional). Example: [{"institution":"MIT","degree":"Bachelor of Science","fieldOfStudy":"Computer Science","startDate":"2015-09-01","endDate":"2019-06-01"}]',
        example: '[]',
      },
      workExperience: {
        type: 'string',
        description:
          'JSON string of work experience array (optional). Example: [{"company":"Google Inc.","position":"Software Engineer","description":"Developed web applications","startDate":"2019-07-01","current":true}]',
        example: '[]',
      },
      cv: {
        type: 'string',
        format: 'binary',
        description: 'CV file in PDF or Word format (required)',
      },
    },
  },
  UpdateCandidateRequest: {
    type: 'object',
    properties: {
      firstName: {
        type: 'string',
        minLength: 2,
        maxLength: 50,
        description: 'First name (optional)',
        example: 'John',
      },
      lastName: {
        type: 'string',
        minLength: 2,
        maxLength: 50,
        description: 'Last name (optional)',
        example: 'Doe',
      },
      email: {
        type: 'string',
        format: 'email',
        description: 'Email address (optional)',
        example: 'john.doe@example.com',
      },
      phone: {
        type: 'string',
        description: 'Phone number (optional)',
        example: '+14155552671',
      },
      address: {
        type: 'string',
        maxLength: 200,
        description: 'Physical address (optional)',
        example: '123 Main St, New York, NY 10001',
      },
      cv: {
        type: 'string',
        format: 'binary',
        description: 'CV file in PDF or Word format (optional)',
      },
    },
  },
};

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LTI - Talent Tracking System API',
      version: '1.0.0',
      description: 'API for managing candidates in the LTI recruitment system',
      contact: {
        name: 'LTI Support',
        email: 'support@lti.com',
      },
    },
    servers: [
      {
        url: process.env.API_BASE_URL || 'http://localhost:3010',
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        ...schemas, // Auto-generated from ALL DTOs
        ...multipartSchemas, // Multipart-specific overrides for file uploads
      },
    },
    tags: [
      {
        name: 'Candidates',
        description: 'Candidate management endpoints',
      },
    ],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
