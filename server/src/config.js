import "dotenv/config";

const config = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  databaseUrl: process.env.DATABASE_URL,
  nodeEnv: process.env.NODE_ENV || "development",
};

if (!config.databaseUrl) {
  throw new Error("DATABASE_URL is missing. Add it to server/.env");
}

export default config;