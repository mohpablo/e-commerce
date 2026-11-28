import "dotenv/config";
import { defineConfig } from "prisma/config";
import { Pool } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  migrate: {
    async adapter(env) {
      const pool = new Pool({
        connectionString: env.DIRECT_URL ?? env.DATABASE_URL,
      });
      return new PrismaNeon(pool);
    },
  },
});