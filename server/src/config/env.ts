export const env = {
  PORT: +(process.env.PORT || 3001),
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'dev-access',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'dev-refresh',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
};
