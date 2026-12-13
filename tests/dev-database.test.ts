import assert from "node:assert/strict";
import { test } from "node:test";
import { openTestDatabase } from "./database";

const url = process.env.TEST_READONLY_DATABASE_URL;
test("existing development data meets stock and reservation invariants", {
  skip: !url && "Set TEST_READONLY_DATABASE_URL for the app schema.",
}, async () => {
  const { client, schema, database } = openTestDatabase(url!, "read-only");
  try {
    await client.$transaction(async (tx) => {
      await tx.$executeRaw`SET TRANSACTION READ ONLY`;
      const [connection] = await tx.$queryRaw<Array<{ schema: string; name: string; readonly: string }>>`
        SELECT current_schema()::text AS schema, current_database() AS name,
               current_setting('transaction_read_only') AS readonly
      `;
      assert.deepEqual(connection, { schema, name: database, readonly: "on" });
      const [counts] = await tx.$queryRaw<Array<{ negative_stock: bigint; duplicate_holds: bigint }>>`
        SELECT (SELECT COUNT(*) FROM "Product" WHERE "stock" < 0) AS negative_stock,
               (SELECT COUNT(*) FROM (
                 SELECT "userId" FROM "Order" WHERE "reservationState" = 'HELD'
                 GROUP BY "userId" HAVING COUNT(*) > 1
               ) AS duplicate_shoppers) AS duplicate_holds
      `;
      assert.equal(counts.negative_stock, BigInt(0), "Products with negative stock");
      assert.equal(counts.duplicate_holds, BigInt(0), "Shoppers with more than one held reservation");
    });
  } finally {
    await client.$disconnect();
  }
});

test("fixture mode refuses the normal application schema before connecting", () => {
  for (const url of [
    "postgresql://fixture@dev-db.example.invalid/shop",
    "postgresql://fixture@dev-db.example.invalid/shop?schema=public",
    "postgresql://fixture@dev-db.example.invalid/shop?schema=portfolio_test_a&schema=public",
    "postgresql://fixture@127.0.0.1/shop?schema=public",
  ]) {
    assert.throws(() => openTestDatabase(url, "fixtures"), /For writes use/);
  }
});
