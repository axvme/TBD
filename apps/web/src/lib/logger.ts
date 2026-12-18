import { createLogger } from "@tbd/observability";

/**
 * Client logger with redaction. Log event names and safe IDs/metadata only;
 * never log document content, titles, emails, tokens, or secrets.
 */
export const appLogger = createLogger({
  module: "web",
  minLevel: import.meta.env.DEV ? "debug" : "info",
});
