import { config as loadEnv } from "dotenv";
import { defineConfig } from "drizzle-kit";

loadEnv({ path: ".env.local" });

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql", // Replaces 'driver'
  dbCredentials: {
    url: process.env.DATABASE_URL!, // Replaces 'connectionString'
  },
  verbose: true,
  strict: true,
});
