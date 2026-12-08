import dotenv from "dotenv";

dotenv.config();

const parseCorsOrigins = (raw: string | undefined): string[] => {
  if (!raw || !raw.trim()) {
    return ["http://localhost:5173"];
  }
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-key-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
};

