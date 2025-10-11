import swaggerJsdoc from 'swagger-jsdoc';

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
        url: 'http://localhost:3010',
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        Candidate: {
          type: 'object',
          required: ['firstName', 'lastName', 'email'],
          properties: {
            id: {
              type: 'integer',
              description: 'Candidate ID',
              example: 1,
            },
            firstName: {
              type: 'string',
              description: 'First name',
              minLength: 2,
              maxLength: 50,
              example: 'John',
            },
            lastName: {
              type: 'string',
              description: 'Last name',
              minLength: 2,
              maxLength: 50,
              example: 'Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address',
              example: 'john.doe@example.com',
            },
            phone: {
              type: 'string',
              description: 'Phone number in E.164 format',
              pattern: '^\\+?[1-9]\\d{1,14}$',
              example: '+14155552671',
            },
            address: {
              type: 'string',
              description: 'Physical address',
              minLength: 5,
              maxLength: 200,
              example: '123 Main St, New York, NY 10001',
            },
            cvFilePath: {
              type: 'string',
              description: 'Path to uploaded CV file',
              example: 'uploads/cv-1234567890-123456789.pdf',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
              example: '2024-01-15T10:30:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
              example: '2024-01-15T10:30:00.000Z',
            },
            education: {
              type: 'array',
              description: 'Education history',
              items: {
                $ref: '#/components/schemas/Education',
              },
            },
            workExperience: {
              type: 'array',
              description: 'Work experience history',
              items: {
                $ref: '#/components/schemas/WorkExperience',
              },
            },
          },
        },
        Education: {
          type: 'object',
          required: ['institution', 'degree'],
          properties: {
            id: {
              type: 'integer',
              description: 'Education entry ID',
              example: 1,
            },
            candidateId: {
              type: 'integer',
              description: 'Associated candidate ID',
              example: 1,
            },
            institution: {
              type: 'string',
              description: 'Educational institution name',
              example: 'MIT',
            },
            degree: {
              type: 'string',
              description: 'Degree obtained',
              example: 'Bachelor of Science',
            },
            fieldOfStudy: {
              type: 'string',
              description: 'Field of study',
              example: 'Computer Science',
              nullable: true,
            },
            startDate: {
              type: 'string',
              format: 'date-time',
              description: 'Start date',
              example: '2015-09-01T00:00:00.000Z',
              nullable: true,
            },
            endDate: {
              type: 'string',
              format: 'date-time',
              description: 'End date',
              example: '2019-06-01T00:00:00.000Z',
              nullable: true,
            },
          },
        },
        WorkExperience: {
          type: 'object',
          required: ['company', 'position'],
          properties: {
            id: {
              type: 'integer',
              description: 'Work experience entry ID',
              example: 1,
            },
            candidateId: {
              type: 'integer',
              description: 'Associated candidate ID',
              example: 1,
            },
            company: {
              type: 'string',
              description: 'Company name',
              example: 'Google Inc.',
            },
            position: {
              type: 'string',
              description: 'Job position',
              example: 'Software Engineer',
            },
            description: {
              type: 'string',
              description: 'Job description',
              example: 'Developed scalable web applications using React and Node.js',
              nullable: true,
            },
            startDate: {
              type: 'string',
              format: 'date-time',
              description: 'Start date',
              example: '2019-07-01T00:00:00.000Z',
              nullable: true,
            },
            endDate: {
              type: 'string',
              format: 'date-time',
              description: 'End date',
              example: '2023-12-31T00:00:00.000Z',
              nullable: true,
            },
            current: {
              type: 'boolean',
              description: 'Currently employed at this position',
              example: false,
              default: false,
            },
          },
        },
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
              description: 'Phone number in E.164 format (required). Must start with + followed by country code and number, 1-15 digits total.',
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
              description: 'JSON string of education array (optional). Example: [{"institution":"MIT","degree":"Bachelor of Science","fieldOfStudy":"Computer Science","startDate":"2015-09-01","endDate":"2019-06-01"}]',
              example: '[]',
            },
            workExperience: {
              type: 'string',
              description: 'JSON string of work experience array (optional). Example: [{"company":"Google Inc.","position":"Software Engineer","description":"Developed web applications","startDate":"2019-07-01","current":true}]',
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
              example: 'John',
            },
            lastName: {
              type: 'string',
              minLength: 2,
              maxLength: 50,
              example: 'Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john.doe@example.com',
            },
            phone: {
              type: 'string',
              example: '+1 (555) 123-4567',
            },
            address: {
              type: 'string',
              maxLength: 200,
              example: '123 Main St, New York, NY 10001',
            },
            cv: {
              type: 'string',
              format: 'binary',
              description: 'CV file (PDF or Word)',
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              $ref: '#/components/schemas/Candidate',
            },
          },
        },
        SuccessListResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Candidate',
              },
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error message',
            },
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  msg: {
                    type: 'string',
                    example: 'Validation error message',
                  },
                  param: {
                    type: 'string',
                    example: 'email',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
