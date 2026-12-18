import { describe, expect, it } from "vitest";
import { GoogleOAuthAdapter } from "./google-adapter.js";
import { hashPassword, verifyPassword } from "./password.js";

describe("password hashing", () => {
  it("hashes with a random salt and verifies only the correct password", async () => {
    const first = await hashPassword("correct horse battery staple");
    const second = await hashPassword("correct horse battery staple");
    expect(first).not.toBe(second);
    expect(first.startsWith("scrypt$")).toBe(true);
    expect(first).not.toContain("correct horse battery staple");
    expect(await verifyPassword("correct horse battery staple", first)).toBe(true);
    expect(await verifyPassword("wrong password value", first)).toBe(false);
    expect(await verifyPassword("anything", "not-a-valid-hash")).toBe(false);
    expect(await verifyPassword("anything", "scrypt$bad$bad")).toBe(false);
  });
});

describe("Google Sign-In adapter (deferred integration)", () => {
  it("reports not-configured and never fabricates a login", async () => {
    const adapter = new GoogleOAuthAdapter(false);
    expect(await adapter.status()).toEqual({
      status: "not-configured",
      reason: "OAuth client is not registered by the Owner",
    });
    await expect(adapter.createAuthorizationUrl()).rejects.toMatchObject({
      code: "GOOGLE_SIGN_IN_NOT_CONFIGURED",
    });
    await expect(adapter.exchangeCode()).rejects.toMatchObject({
      code: "GOOGLE_SIGN_IN_NOT_CONFIGURED",
    });
  });
});
