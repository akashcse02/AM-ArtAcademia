import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../.env') });

const isProduction = process.env.NODE_ENV === 'production';
const developmentAccessSecret = 'am-art-academia-local-access-secret-change-before-deploy-2026';
const developmentRefreshSecret = 'am-art-academia-local-refresh-secret-change-before-deploy-2026';

function requiredSecret(value: string | undefined, fallback: string, label: string) {
  if (isProduction && (!value || value.length < 32 || value.startsWith('dev-only-'))) {
    throw new Error(`${label} must be set to a random value of at least 32 characters in production.`);
  }
  return value && value.length >= 32 ? value : fallback;
}

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendOrigins: (process.env.FRONTEND_ORIGIN || 'http://localhost:3000').split(',').map((item) => item.trim()),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/artverse',
  accessSecret: requiredSecret(process.env.JWT_ACCESS_SECRET, developmentAccessSecret, 'JWT_ACCESS_SECRET'),
  refreshSecret: requiredSecret(process.env.JWT_REFRESH_SECRET, developmentRefreshSecret, 'JWT_REFRESH_SECRET'),
  cookieSecure: isProduction,
};
