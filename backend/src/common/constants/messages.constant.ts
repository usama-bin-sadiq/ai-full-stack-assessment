export const Messages = {
  // Auth
  AUTH_USER_CREATED: 'User registered successfully',
  AUTH_LOGIN_SUCCESS: 'Login successful',
  AUTH_INVALID_CREDENTIALS: 'Invalid credentials',
  AUTH_USER_ALREADY_EXISTS: 'Email already registered',
  AUTH_USER_NOT_FOUND: 'User not found',
  AUTH_UNAUTHORIZED: 'Unauthorized access',
  AUTH_LOGOUT: 'Logged out successfully',

  // Credits
  CREDITS_INSUFFICIENT: 'Insufficient credits',
  CREDITS_DEDUCTED: 'Credits deducted successfully',
  CREDITS_REFUNDED: 'Credits refunded due to generation failure',
  CREDITS_BALANCE_FETCHED: 'Credit balance fetched successfully',

  // Generations
  GENERATION_LYRICS_SUCCESS: 'Lyrics generated successfully',
  GENERATION_PROMPT_SUCCESS: 'Music prompt generated successfully',
  GENERATION_FAILED: 'AI generation failed',
  GENERATION_HISTORY_EMPTY: 'No generations yet',
  GENERATION_HISTORY_FETCHED: 'History fetched successfully',

  // General
  ERROR_INTERNAL_SERVER: 'Internal server error',
  ERROR_BAD_REQUEST: 'Bad request',
  ERROR_NOT_FOUND: 'Resource not found',
  ERROR_VALIDATION_FAILED: 'Validation failed',
  SUCCESS: 'Success',
} as const;

export type MessageKey = keyof typeof Messages;
