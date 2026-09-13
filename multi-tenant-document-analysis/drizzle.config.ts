import { defineConfig } from "drizzle-kit";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}

export default defineConfig({
  schema: "./db/schema.ts",       // Changed from "./src/db/schema.ts"
  out: "./db/migrations",         // Changed from "./src/db/migrations"
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
