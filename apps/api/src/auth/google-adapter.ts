import { AppError, type OAuthAdapter } from "@tbd/contracts";

/**
 * Google Sign-In is intentionally NOT active in Stage 01. This adapter only
 * reports the truthful state and refuses to fabricate a login. Live OAuth needs
 * an Owner-registered OAuth client and is deferred to a later stage.
 */
export class GoogleOAuthAdapter implements OAuthAdapter {
  readonly provider = "google" as const;
  private readonly hasClientId: boolean;

  constructor(haveClientId: boolean) {
    this.hasClientId = haveClientId;
  }

  async status(): Promise<{ status: "not-configured"; reason: string }> {
    return {
      status: "not-configured",
      reason: this.hasClientId
        ? "Google Sign-In adapter is not implemented in Stage 01"
        : "OAuth client is not registered by the Owner",
    };
  }

  async createAuthorizationUrl(): Promise<string> {
    throw new AppError(
      "GOOGLE_SIGN_IN_NOT_CONFIGURED",
      "Google Sign-In is not configured in Stage 01",
    );
  }

  async exchangeCode(): Promise<{ accountId: string }> {
    throw new AppError(
      "GOOGLE_SIGN_IN_NOT_CONFIGURED",
      "Google Sign-In is not configured in Stage 01",
    );
  }
}
