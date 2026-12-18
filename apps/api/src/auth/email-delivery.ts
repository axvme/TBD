export type EmailPurpose = "verify-email" | "reset-password";

export interface EmailMessageInput {
  to: string;
  purpose: EmailPurpose;
  token: string;
  expiresAt: string;
}

export interface EmailDeliveryOutcome {
  delivered: boolean;
  reason?: "email-delivery-disabled" | "delivery-failed";
}

export interface EmailDelivery {
  readonly available: boolean;
  sendVerificationEmail(input: EmailMessageInput): Promise<EmailDeliveryOutcome>;
  sendPasswordResetEmail(input: EmailMessageInput): Promise<EmailDeliveryOutcome>;
}

/** Default Stage 01 delivery: no email is sent; no production flow is claimed. */
export class DisabledEmailDelivery implements EmailDelivery {
  readonly available = false;

  async sendVerificationEmail(): Promise<EmailDeliveryOutcome> {
    return { delivered: false, reason: "email-delivery-disabled" };
  }

  async sendPasswordResetEmail(): Promise<EmailDeliveryOutcome> {
    return { delivered: false, reason: "email-delivery-disabled" };
  }
}

export interface CapturedEmail {
  to: string;
  purpose: EmailPurpose;
  token: string;
  expiresAt: string;
  capturedAt: string;
}

/**
 * Local development/test mailbox. Tokens stay in process memory and are never
 * written to logs. Never enabled in production; must be explicitly enabled via
 * AUTH_DEV_MAILBOX for local verification flows.
 */
export class LocalDevMailbox implements EmailDelivery {
  readonly available = true;
  private readonly messages: CapturedEmail[] = [];

  async sendVerificationEmail(input: EmailMessageInput): Promise<EmailDeliveryOutcome> {
    this.capture(input);
    return { delivered: true };
  }

  async sendPasswordResetEmail(input: EmailMessageInput): Promise<EmailDeliveryOutcome> {
    this.capture(input);
    return { delivered: true };
  }

  private capture(input: EmailMessageInput): void {
    this.messages.push({
      ...input,
      capturedAt: new Date().toISOString(),
    });
    if (this.messages.length > 100) this.messages.splice(0, this.messages.length - 100);
  }

  list(): CapturedEmail[] {
    return this.messages.map((message) => ({ ...message }));
  }

  clear(): void {
    this.messages.length = 0;
  }
}
