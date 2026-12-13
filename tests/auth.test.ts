import assert from "node:assert/strict";
import { createRequire, Module } from "node:module";
import { after, test } from "node:test";
import { NextRequest } from "next/server";

const load = createRequire(import.meta.url);
const id = load.resolve("../lib/auth");
let role: "USER" | "ADMIN" | undefined;
let signup: unknown;
const stub = new Module(id);
stub.filename = id;
stub.loaded = true;
stub.exports = { auth: { api: {
  getSession: async () => role ? { user: { role } } : null,
  signUpEmail: async (input: unknown) => { signup = input; },
  signInEmail: async () => ({ user: { role } }),
} } };
assert.equal(load.cache[id], undefined);
load.cache[id] = stub;
after(() => { delete load.cache[id]; });

const { signUp }: typeof import("../services/auth/auth.service") = load("../services/auth/auth.service");
const { loginAction }: typeof import("../app/actions/auth.action") = load("../app/actions/auth.action");
const { proxy }: typeof import("../proxy") = load("../proxy");

test("signup rejects a mismatched password and only forwards accepted signup fields", async () => {
  const input = { name: " Example Shopper ", email: "shopper@example.invalid",
    password: "test-password", confirmPassword: "wrong", role: "ADMIN" };
  const result = await signUp(input);
  assert.equal(result.success, false);
  if (!result.success) assert.ok(result.errors.confirmPassword.length);
  assert.equal(signup, undefined);
  assert.equal((await signUp({ ...input, confirmPassword: input.password })).success, true);
  assert.deepEqual(signup, { body: { name: "Example Shopper", email: input.email, password: input.password } });
});

test("login redirects a known shopper and admin to their respective landing pages", async (t) => {
  t.after(() => { role = undefined; });
  const form = new FormData();
  form.set("email", "shopper@example.invalid");
  form.set("password", "test-password");
  for (const [identity, location] of [["USER", "/"], ["ADMIN", "/admin"]] as const) {
    role = identity;
    await assert.rejects(loginAction({}, form), (error: { digest?: string }) =>
      error.digest?.split(";")[2] === location);
  }
});

test("guest routes redirect to login and admin routes check the session role", async (t) => {
  t.after(() => { role = undefined; });
  const request = (path: string) => new NextRequest(new URL(path, "https://shop.example.invalid"));
  role = undefined;
  for (const path of ["/cart", "/orders", "/checkout", "/admin/payments"]) {
    assert.equal((await proxy(request(path))).headers.get("location"), "https://shop.example.invalid/login");
  }
  role = "USER";
  assert.equal((await proxy(request("/admin/orders"))).headers.get("location"), "https://shop.example.invalid/unauthorized");
  assert.equal((await proxy(request("/cart"))).headers.get("location"), null);
  role = "ADMIN";
  assert.equal((await proxy(request("/admin/orders"))).headers.get("location"), null);
});
