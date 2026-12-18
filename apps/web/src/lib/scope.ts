import type { AuthUser, OwnerScope } from "@tbd/contracts";

export function ownerScopeForUser(user: AuthUser | null): OwnerScope {
  return user ? `account:${user.id}` : "guest";
}

export function authErrorToMessage(error: unknown): string {
  if (error && typeof error === "object" && "code" in error && "message" in error) {
    const code = String((error as { code: unknown }).code);
    switch (code) {
      case "INVALID_CREDENTIALS":
        return "Email atau password salah.";
      case "EMAIL_NOT_VERIFIED":
        return "Email belum diverifikasi. Verifikasi diperlukan sebelum masuk.";
      case "ACCOUNT_LOCKED":
        return "Terlalu banyak percobaan masuk. Coba lagi nanti.";
      case "EMAIL_ALREADY_REGISTERED":
        return "Email ini sudah terdaftar.";
      case "TOKEN_INVALID":
        return "Token tidak valid atau sudah kedaluwarsa.";
      case "NETWORK_ERROR":
        return "Layanan akun tidak dapat dihubungi. Mode tamu tetap berfungsi.";
      case "GOOGLE_SIGN_IN_NOT_CONFIGURED":
        return "Google Sign-In belum dikonfigurasi pada Stage 01.";
      default:
        return String((error as { message: unknown }).message);
    }
  }
  return "Terjadi kesalahan. Coba lagi.";
}

export function formatLocalTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}
