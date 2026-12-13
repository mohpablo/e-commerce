import assert from "node:assert/strict";
import { test } from "node:test";
import { getObjectUrl, getUploadUrl } from "../lib/storage";

test("media signs the configured object path with separate upload and read lifetimes", async (t) => {
  const config = {
    AWS_ENDPOINT_URL_S3: "https://storage.example.invalid",
    AWS_REGION: "us-east-1",
    AWS_ACCESS_KEY_ID: "fixture-key",
    AWS_SECRET_ACCESS_KEY: "fixture-secret",
    NEON_STORAGE_BUCKET: "fixture-bucket",
  };
  const previous = Object.fromEntries(Object.keys(config).map((key) => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  const key = "products/fixture/a photo.webp";
  const upload = new URL(await getUploadUrl(key, "image/webp"));
  const read = new URL(await getObjectUrl(key));
  for (const link of [upload, read]) {
    assert.equal(link.origin, config.AWS_ENDPOINT_URL_S3);
    assert.equal(decodeURIComponent(link.pathname), "/fixture-bucket/" + key);
    assert.ok(link.searchParams.get("X-Amz-Signature"));
  }
  assert.equal(upload.searchParams.get("X-Amz-Expires"), "300");
  assert.equal(read.searchParams.get("X-Amz-Expires"), "3600");
});
