export const App = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  JWT_EXPIRES_IN: '1h', // Short-lived access token
  BCRYPT_SALT_ROUNDS: 10,
} as const;
