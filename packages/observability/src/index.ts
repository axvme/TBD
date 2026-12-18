export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogRecord {
  timestamp: string;
  level: LogLevel;
  module: string;
  event: string;
  correlationId?: string;
  data?: Record<string, unknown>;
}

export interface LogSink {
  write(record: LogRecord): void;
}

export interface Logger {
  debug(event: string, data?: Record<string, unknown>): void;
  info(event: string, data?: Record<string, unknown>): void;
  warn(event: string, data?: Record<string, unknown>): void;
  error(event: string, data?: Record<string, unknown>): void;
}

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const REDACTED = "[REDACTED]";

/**
 * Keys whose values must never be written to logs, regardless of level.
 * Matching is case-insensitive and ignores underscores/hyphens.
 */
const SENSITIVE_KEYS = new Set([
  "password",
  "passwd",
  "passphrase",
  "token",
  "accesstoken",
  "refreshtoken",
  "idtoken",
  "sessiontoken",
  "verificationtoken",
  "resettoken",
  "apikey",
  "byokkey",
  "secret",
  "clientsecret",
  "privatekey",
  "recoverykey",
  "authorization",
  "cookie",
  "setcookie",
  "content",
  "documentcontent",
  "plaintext",
  "prompt",
  "messages",
  "email",
  "databaseurl",
]);

const STRING_PATTERNS: Array<[RegExp, string]> = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, REDACTED],
  [/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, `Bearer ${REDACTED}`],
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, REDACTED],
  [/\bsk-[A-Za-z0-9_-]{10,}\b/g, REDACTED],
  [/\bgh[pousr]_[A-Za-z0-9]{10,}\b/g, REDACTED],
  [/\bAIza[0-9A-Za-z_-]{20,}\b/g, REDACTED],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, REDACTED],
  [/\bscrypt\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+\b/g, REDACTED],
];

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[_-]/g, "");
}

export function isSensitiveKey(key: string): boolean {
  return SENSITIVE_KEYS.has(normalizeKey(key));
}

export function redactString(input: string): string {
  let output = input;
  for (const [pattern, replacement] of STRING_PATTERNS) {
    output = output.replace(pattern, replacement);
  }
  return output;
}

/**
 * Recursively copies a value for logging. Sensitive keys are replaced and
 * token-like strings are scrubbed. Errors are reduced to name + scrubbed
 * message; stacks are omitted by default.
 */
export function redactValue(value: unknown, depth = 0, seen = new WeakSet<object>()): unknown {
  if (depth > 6) return "[TRUNCATED]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") return redactString(value);
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "function" || typeof value === "symbol") return "[UNSUPPORTED]";
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Error) {
    const base: Record<string, unknown> = {
      name: value.name,
      message: redactString(value.message),
    };
    if ("code" in value && typeof (value as { code?: unknown }).code === "string") {
      base.code = (value as { code: string }).code;
    }
    return base;
  }
  if (typeof value === "object") {
    if (seen.has(value)) return "[CIRCULAR]";
    seen.add(value);
    if (Array.isArray(value)) {
      return value.slice(0, 50).map((item) => redactValue(item, depth + 1, seen));
    }
    const result: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (isSensitiveKey(key)) {
        result[key] = REDACTED;
      } else {
        result[key] = redactValue(nested, depth + 1, seen);
      }
    }
    return result;
  }
  return String(value);
}

export function redactData(data: Record<string, unknown> | undefined): Record<string, unknown> | undefined {
  if (!data) return undefined;
  return redactValue(data) as Record<string, unknown>;
}

export class ConsoleLogSink implements LogSink {
  write(record: LogRecord): void {
    const serialized = JSON.stringify(record);
    if (record.level === "error") {
      console.error(serialized);
    } else if (record.level === "warn") {
      console.warn(serialized);
    } else {
      console.info(serialized);
    }
  }
}

/** Test/verification sink. Keeps records in memory only; never used in production. */
export class MemoryLogSink implements LogSink {
  readonly records: LogRecord[] = [];

  write(record: LogRecord): void {
    this.records.push(record);
  }

  serialized(): string {
    return JSON.stringify(this.records);
  }

  clear(): void {
    this.records.length = 0;
  }
}

export interface LoggerOptions {
  module: string;
  sink?: LogSink;
  correlationId?: string;
  minLevel?: LogLevel;
  now?: () => Date;
}

export function createLogger(options: LoggerOptions): Logger {
  const sink = options.sink ?? new ConsoleLogSink();
  const minLevel = options.minLevel ?? "info";
  const now = options.now ?? (() => new Date());
  const moduleName = options.module;
  const correlationId = options.correlationId;

  function emit(level: LogLevel, event: string, data?: Record<string, unknown>): void {
    if (LEVEL_PRIORITY[level] < LEVEL_PRIORITY[minLevel]) return;
    const safeData = redactData(data);
    const record: LogRecord = {
      timestamp: now().toISOString(),
      level,
      module: moduleName,
      event: redactString(event),
      ...(correlationId ? { correlationId } : {}),
      ...(safeData ? { data: safeData } : {}),
    };
    sink.write(record);
  }

  return {
    debug: (event, data) => emit("debug", event, data),
    info: (event, data) => emit("info", event, data),
    warn: (event, data) => emit("warn", event, data),
    error: (event, data) => emit("error", event, data),
  };
}
