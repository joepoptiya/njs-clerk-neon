import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db/schema.ts",       // Changed from "./src/db/schema.ts"
  out: "./db/migrations",         // Changed from "./src/db/migrations"
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
