export const VALIDATION_RULES = {
  PHONE_REGEX: /^\+?[1-9]\d{1,14}$/,
  PHONE_ERROR:
    'Phone number must be in E.164 format (e.g., +1234567890). It should start with + followed by country code and number, with 1-15 digits total',

  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50,
  },

  ADDRESS: {
    MIN_LENGTH: 5,
    MAX_LENGTH: 200,
  },
};
