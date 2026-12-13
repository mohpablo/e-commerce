import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

export function openTestDatabase(raw: string, mode: "fixtures" | "read-only") {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Provide a valid PostgreSQL connection URL.");
  }
  const local = url.hostname === "127.0.0.1";
  const schema = url.searchParams.get("schema") ?? "public";
  const database = decodeURIComponent(url.pathname.slice(1));
  const fixtureSchema = /^portfolio_test_[a-z0-9_]{1,40}$/.test(schema);
  const disposableLocalDatabase = local && database === "ecommerce_reservations_test" && schema === "public";
  if (
    !["postgresql:", "postgres:"].includes(url.protocol) || !url.hostname || !url.username ||
    !/^[a-zA-Z0-9_-]+$/.test(database) || !/^[a-z_][a-z0-9_]{0,62}$/.test(schema) ||
    url.hash || url.searchParams.getAll("schema").length > 1 || url.hostname.includes("-pooler.") ||
    (mode === "fixtures" && !fixtureSchema && !disposableLocalDatabase)
  ) {
    throw new Error("Use a direct PostgreSQL URL. For writes use ?schema=portfolio_test_<name>, or the disposable local ecommerce_reservations_test database.");
  }
  // Pass only explicit driver settings, never connection overrides from the URL.
  url.search = "";
  const client = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: url.toString(),
      connectionTimeoutMillis: 5_000,
      options: `-c search_path=${schema}${mode === "read-only" ? " -c default_transaction_read_only=on" : ""}`,
      ssl: local ? false : { rejectUnauthorized: true },
    }, { schema }),
  });
  return { client, database, schema };
}
