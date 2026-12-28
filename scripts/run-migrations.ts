import { config as loadEnv } from "dotenv";
loadEnv({ path: ".env.local" });

import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import { neon } from "@neondatabase/serverless";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }
  const sql = neon(databaseUrl);

  const files = process.argv.slice(2);
  const dir = "./drizzle";
  const targets = files.length
    ? files
    : readdirSync(dir).filter((f) => f.endsWith(".sql"));

  for (const file of targets) {
    const fullPath = join(dir, file);
    const content = readFileSync(fullPath, "utf-8");
    const statements = content
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter(Boolean);

    console.log(`Applying ${file} (${statements.length} statements)...`);
    for (const statement of statements) {
      await sql.query(statement);
    }
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
