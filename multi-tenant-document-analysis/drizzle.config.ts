import { defineConfig } from "drizzle-kit";

// Migrations need owner privileges (ALTER TABLE, CREATE POLICY, etc.) that
// app_user (DATABASE_URL) doesn't have — RLS is enforced by not granting them.
if (!process.env.DATABASE_URL_MIGRATIONS) {
    throw new Error("DATABASE_URL_MIGRATIONS is not set");
}

export default defineConfig({
  schema: "./db/schema/index.ts",
  out: "./db/migrations",         // Changed from "./src/db/migrations"
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_MIGRATIONS!,
  },
});
