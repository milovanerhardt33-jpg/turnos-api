import dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT || 8080;
export const APP_NAME = process.env.APP_NAME || "Sistema Backend de Turnos y Reservas";
export const APP_ENV = process.env.APP_ENV || "development";
export const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/turnos-api";
