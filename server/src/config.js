import "dotenv/config";

const config = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL,
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  businessTimeZone: process.env.BUSINESS_TZ || "Asia/Kolkata",
  slotStepMinutes: Number(process.env.SLOT_STEP_MINUTES) || 15,
  maxDaysAhead: Number(process.env.MAX_DAYS_AHEAD) || 60,
};

if (!config.databaseUrl) {
  throw new Error("DATABASE_URL is missing. Add it");
}

if(!config.jwtSecret){
  throw new Error("JWT token is missing. Add it");
}

export default config;