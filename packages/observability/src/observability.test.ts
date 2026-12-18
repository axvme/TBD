import { describe, expect, it } from "vitest";
import {
  MemoryLogSink,
  createLogger,
  redactData,
  redactString,
  redactValue,
} from "./index.js";

describe("@tbd/observability redaction", () => {
  it("redacts sensitive keys recursively, including camelCase and snake_case", () => {
    const safe = redactData({
      password: "hunter2-hunter2",
      nested: {
        access_token: "abc123",
        apiKey: "my-api-key",
        privateKey: "-----BEGIN PRIVATE KEY-----x-----END PRIVATE KEY-----",
        documentContent: "Isi dokumen rahasia",
        content: "Rahasia",
        email: "user@example.com",
        label: "aman",
      },
    }) as Record<string, any>;

    expect(safe.password).toBe("[REDACTED]");
    expect(safe.nested.access_token).toBe("[REDACTED]");
    expect(safe.nested.apiKey).toBe("[REDACTED]");
    expect(safe.nested.privateKey).toBe("[REDACTED]");
    expect(safe.nested.documentContent).toBe("[REDACTED]");
    expect(safe.nested.content).toBe("[REDACTED]");
    expect(safe.nested.email).toBe("[REDACTED]");
    expect(safe.nested.label).toBe("aman");
  });

  it("scrubs token-like strings embedded in messages", () => {
    const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3OCJ9.signaturePart123456";
    const source = [
      "Authorization: Bearer abc.def.ghi",
      jwt,
      "sk-1234567890abcdefghij",
      "ghp_1234567890abcdefghij",
      "AIzaSyA1234567890abcdefghijklmnop",
      "xoxb-1234567890-abcdefghij",
      "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----",
      "scrypt$c2FsdA==$aGFzaA==",
    ].join(" ");
    const scrubbed = redactString(source);
    expect(scrubbed).not.toContain(jwt);
    expect(scrubbed).not.toContain("sk-1234567890abcdefghij");
    expect(scrubbed).not.toContain("ghp_1234567890abcdefghij");
    expect(scrubbed).not.toContain("AIzaSyA1234567890abcdefghijklmnop");
    expect(scrubbed).not.toContain("xoxb-1234567890-abcdefghij");
    expect(scrubbed).not.toContain("BEGIN PRIVATE KEY");
    expect(scrubbed).not.toContain("scrypt$");
    expect(scrubbed).toContain("[REDACTED]");
  });

  it("never writes secrets or plaintext to the sink", () => {
    const sink = new MemoryLogSink();
    const logger = createLogger({
      module: "test",
      sink,
      correlationId: "corr-1",
      now: () => new Date("2026-12-18T10:00:00.000Z"),
    });

    logger.info("document.saved", {
      documentId: "doc-1",
      content: "Isi dokumen yang sangat rahasia",
      token: "session-token-value",
      password: "super-secret-password",
      apiKey: "sk-abcdefghijklmnopqrstuvwxyz",
      note: "Bearer raw-bearer-token",
    });

    const serialized = sink.serialized();
    expect(serialized).not.toContain("Isi dokumen yang sangat rahasia");
    expect(serialized).not.toContain("session-token-value");
    expect(serialized).not.toContain("super-secret-password");
    expect(serialized).not.toContain("sk-abcdefghijklmnopqrstuvwxyz");
    expect(serialized).not.toContain("raw-bearer-token");
    expect(serialized).toContain("doc-1");
    expect(serialized).toContain("corr-1");
    expect(sink.records[0]).toMatchObject({
      timestamp: "2026-12-18T10:00:00.000Z",
      level: "info",
      module: "test",
      event: "document.saved",
      correlationId: "corr-1",
    });
  });

  it("respects minimum level and reduces errors without stacks", () => {
    const sink = new MemoryLogSink();
    const logger = createLogger({ module: "test", sink, minLevel: "warn" });
    logger.debug("ignored");
    logger.info("ignored-too");
    const error = new Error("Failed with Bearer secret-token-123");
    logger.error("auth.failed", { error, password: "nope" });
    expect(sink.records).toHaveLength(1);
    const record = sink.records[0];
    expect(record?.level).toBe("error");
    const serialized = JSON.stringify(record);
    expect(serialized).not.toContain("secret-token-123");
    expect(serialized).not.toContain("nope");
    expect(serialized).not.toContain("stack");
  });

  it("handles circular structures and deep nesting safely", () => {
    const circular: Record<string, unknown> = { name: "loop" };
    circular.self = circular;
    expect(redactValue(circular)).toEqual({ name: "loop", self: "[CIRCULAR]" });
    let deep: unknown = "leaf";
    for (let i = 0; i < 10; i += 1) deep = { nested: deep };
    expect(JSON.stringify(redactValue(deep))).toContain("[TRUNCATED]");
  });
});
