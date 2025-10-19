import dotenv from 'dotenv';
dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '8080', 10),
  jwtSecret: process.env.JWT_SECRET || 'change_me',
  databaseUrl: process.env.DATABASE_URL || 'postgres://smartfarm:smartfarm_password@localhost:5432/smartfarm',
  openWeatherKey: process.env.OPENWEATHER_API_KEY || '',
  weatherbitKey: process.env.WEATHERBIT_API_KEY || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'no-reply@smartfarm.local',
  },
  twilio: {
    sid: process.env.TWILIO_ACCOUNT_SID || '',
    token: process.env.TWILIO_AUTH_TOKEN || '',
    from: process.env.TWILIO_FROM || '',
  },
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
