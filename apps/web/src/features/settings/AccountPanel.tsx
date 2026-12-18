import { useState, type FormEvent } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, LogIn, LogOut, UserPlus, Users } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Field, TextInput } from "../../components/ui/field";
import { queryKeys } from "../../lib/query-keys";
import { authErrorToMessage, formatLocalTime, ownerScopeForUser } from "../../lib/scope";
import { AuthApiError } from "../../services/auth-http";
import { useAppServices } from "../../services/context";
import { useAuthStore } from "../../stores/auth-store";
import { MigrationDialog } from "./MigrationDialog";

type AuthTab = "login" | "register";

export function AccountPanel() {
  const { repository, authService, logger } = useAppServices();
  const queryClient = useQueryClient();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const session = useAuthStore((state) => state.session);
  const serviceAvailable = useAuthStore((state) => state.serviceAvailable);
  const setAccount = useAuthStore((state) => state.setAccount);
  const setGuest = useAuthStore((state) => state.setGuest);

  const [authTab, setAuthTab] = useState<AuthTab>("login");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [migrationOpen, setMigrationOpen] = useState(false);
  const [migrationNotice, setMigrationNotice] = useState<string | null>(null);

  const isAccount = authStatus === "account" && user !== null;
  const accountScope = ownerScopeForUser(isAccount ? user : null);

  const sessionsQuery = useQuery({
    queryKey: queryKeys.accountSessions(user?.id ?? "none"),
    queryFn: () => authService.listSessions(),
    enabled: isAccount,
  });

  const guestDocumentsQuery = useQuery({
    queryKey: queryKeys.documents("guest"),
    queryFn: () => repository.listDocuments("guest"),
    enabled: isAccount,
  });

  const guestProjectsQuery = useQuery({
    queryKey: queryKeys.projects("guest"),
    queryFn: () => repository.listProjects("guest"),
    enabled: isAccount,
  });

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setBusy(true);
    try {
      const result = await authService.login({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      setAccount(result.user, result.session);
      setLoginPassword("");
      setAuthNotice(`Berhasil masuk sebagai ${result.user.displayName}.`);
      logger.info("auth.login.ui_success", { userId: result.user.id });
    } catch (error) {
      setAuthError(authErrorToMessage(error));
      logger.warn("auth.login.ui_failed", {
        code: error instanceof AuthApiError ? error.code : "unknown",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    setBusy(true);
    try {
      const result = await authService.register({
        email: registerEmail.trim(),
        password: registerPassword,
        displayName: registerName.trim(),
      });
      setRegisterPassword("");
      setLoginEmail(result.user.email);
      setAuthNotice(
        result.verification.deliveryAvailable
          ? result.verification.message
          : `${result.verification.message} Verifikasi email diperlukan sebelum masuk.`,
      );
      setAuthTab("login");
      logger.info("auth.register.ui_success", {
        userId: result.user.id,
        deliveryAvailable: result.verification.deliveryAvailable,
      });
    } catch (error) {
      setAuthError(authErrorToMessage(error));
      logger.warn("auth.register.ui_failed", {
        code: error instanceof AuthApiError ? error.code : "unknown",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    setSessionError(null);
    setMigrationNotice(null);
    try {
      await authService.logout();
      logger.info("auth.logout.ui", { userId: user?.id ?? null });
    } catch (error) {
      logger.warn("auth.logout.ui_failed", {
        code: error instanceof AuthApiError ? error.code : "unknown",
      });
    } finally {
      setGuest();
      setBusy(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    setBusy(true);
    setSessionError(null);
    try {
      await authService.revokeSession(sessionId);
      await queryClient.invalidateQueries({ queryKey: queryKeys.accountSessions(user?.id ?? "none") });
      logger.info("auth.session.ui_revoked", { userId: user?.id ?? null, sessionId });
    } catch (error) {
      setSessionError(authErrorToMessage(error));
      logger.warn("auth.session.ui_revoke_failed", {
        code: error instanceof AuthApiError ? error.code : "unknown",
      });
    } finally {
      setBusy(false);
    }
  };

  const guestDocumentCount = guestDocumentsQuery.data?.length ?? 0;
  const guestProjectCount = guestProjectsQuery.data?.length ?? 0;
  const guestQueriesReady = guestDocumentsQuery.isSuccess && guestProjectsQuery.isSuccess;

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-base font-semibold">Akun dan sesi</h2>
        <p className="text-sm text-secondary">
          Mode Tamu dapat dipakai tanpa akun. Akun memakai layanan auth netral-vendor; Google
          Sign-In dan pengiriman email belum diaktifkan pada Stage 01.
        </p>
      </section>

      {authStatus === "loading" ? (
        <p className="text-sm text-secondary">Memeriksa sesi akun…</p>
      ) : null}

      {isAccount && user ? (
        <div className="space-y-6">
          <section className="rounded-panel border border-line bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-base font-semibold">{user.displayName}</h3>
                <p className="text-sm text-secondary">{user.email}</p>
                <p className="text-xs text-secondary">
                  Peran: {user.role} · Email:{" "}
                  {user.emailVerified ? "terverifikasi" : "belum terverifikasi"}
                  {session ? ` · Sesi aktif sampai ${formatLocalTime(session.expiresAt)}` : ""}
                </p>
              </div>
              <Button variant="secondary" onClick={() => void handleLogout()} disabled={busy}>
                <LogOut aria-hidden="true" className="h-4 w-4" />
                Keluar
              </Button>
            </div>
            <p className="mt-3 rounded-control border border-line bg-app p-2 text-xs text-secondary">
              Catatan Stage 01: layanan akun lokal berjalan dengan penyimpanan in-memory. Akun dan
              sesi hilang saat API lokal dimulai ulang; ini belum adapter produksi.
            </p>
          </section>

          <section className="rounded-panel border border-line bg-surface p-4">
            <h3 className="mb-3 text-base font-semibold">Sesi aktif</h3>
            {sessionsQuery.isPending ? (
              <p className="text-sm text-secondary">Memuat sesi…</p>
            ) : sessionsQuery.isError ? (
              <p role="alert" className="text-sm text-danger">
                Gagal memuat sesi dari layanan akun.
              </p>
            ) : (sessionsQuery.data ?? []).length === 0 ? (
              <p className="text-sm text-secondary">Tidak ada sesi aktif.</p>
            ) : (
              <ul className="space-y-2">
                {(sessionsQuery.data ?? []).map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-app px-3 py-2"
                  >
                    <div className="min-w-0 text-sm">
                      <p className="font-medium text-primary">
                        {item.current ? "Sesi ini" : "Sesi perangkat lain"}
                      </p>
                      <p className="text-xs text-secondary">
                        Dibuat {formatLocalTime(item.createdAt)} · Kedaluwarsa{" "}
                        {formatLocalTime(item.expiresAt)}
                        {item.userAgent ? ` · ${item.userAgent}` : ""}
                      </p>
                    </div>
                    {!item.current ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleRevokeSession(item.id)}
                      >
                        Cabut sesi
                      </Button>
                    ) : (
                      <span className="rounded-full border border-line px-2 py-1 text-xs text-secondary">
                        Aktif
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {sessionError ? (
              <p role="alert" className="mt-2 text-sm text-danger">
                {sessionError}
              </p>
            ) : null}
          </section>

          <section className="rounded-panel border border-line bg-surface p-4">
            <h3 className="text-base font-semibold">Transisi data tamu ke akun</h3>
            <p className="mt-1 text-sm text-secondary">
              Data tamu tidak dipindahkan otomatis. Tinjau jumlah data, konflik, dan konfirmasi
              sebelum menyalin data ke akun ini.
            </p>
            {guestQueriesReady ? (
              <p className="mt-2 text-sm text-primary">
                Data tamu di perangkat: {guestDocumentCount} dokumen, {guestProjectCount} proyek.
              </p>
            ) : (
              <p className="mt-2 text-sm text-secondary">Memeriksa data tamu lokal…</p>
            )}
            {migrationNotice ? (
              <p role="status" className="mt-2 rounded-control border border-success p-2 text-sm">
                {migrationNotice}
              </p>
            ) : null}
            <div className="mt-3">
              <Button
                variant="secondary"
                disabled={!guestQueriesReady || (guestDocumentCount === 0 && guestProjectCount === 0)}
                onClick={() => setMigrationOpen(true)}
              >
                <Users aria-hidden="true" className="h-4 w-4" />
                Tinjau migrasi data tamu
              </Button>
            </div>
          </section>

          {migrationOpen ? (
            <MigrationDialog
              open={migrationOpen}
              onOpenChange={setMigrationOpen}
              targetUserId={user.id}
              onMigrated={(result) => {
                setMigrationNotice(
                  `Migrasi selesai: ${result.migrated.documentIds.length} dokumen dan ${result.migrated.projectIds.length} proyek disalin ke akun ini.`,
                );
                logger.info("migration.ui_completed", {
                  documentCount: result.migrated.documentIds.length,
                  projectCount: result.migrated.projectIds.length,
                  skippedCount: result.skipped.length,
                });
                void queryClient.invalidateQueries({ queryKey: queryKeys.documents(accountScope) });
                void queryClient.invalidateQueries({ queryKey: queryKeys.projects(accountScope) });
                void queryClient.invalidateQueries({ queryKey: queryKeys.documents("guest") });
                void queryClient.invalidateQueries({ queryKey: queryKeys.projects("guest") });
              }}
            />
          ) : null}
        </div>
      ) : null}

      {authStatus === "guest" ? (
        <div className="space-y-5">
          {serviceAvailable === false ? (
            <p
              role="status"
              className="rounded-control border border-warning bg-surface p-3 text-sm text-primary"
            >
              Layanan akun tidak dapat dihubungi. Mode Tamu tetap berfungsi penuh untuk data lokal.
            </p>
          ) : null}

          {authNotice ? (
            <p
              role="status"
              className="rounded-control border border-success bg-surface p-3 text-sm text-primary"
            >
              {authNotice}
            </p>
          ) : null}

          <section className="rounded-panel border border-line bg-surface p-4">
            <Tabs.Root
              value={authTab}
              onValueChange={(value) => {
                setAuthTab(value as AuthTab);
                setAuthError(null);
              }}
            >
              <Tabs.List
                aria-label="Mode autentikasi"
                className="mb-4 flex gap-1 border-b border-line"
              >
                <Tabs.Trigger
                  value="login"
                  className="min-h-10 px-3 text-sm text-secondary data-[state=active]:border-b-2 data-[state=active]:border-accent data-[state=active]:font-medium data-[state=active]:text-primary"
                >
                  Masuk
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="register"
                  className="min-h-10 px-3 text-sm text-secondary data-[state=active]:border-b-2 data-[state=active]:border-accent data-[state=active]:font-medium data-[state=active]:text-primary"
                >
                  Daftar
                </Tabs.Trigger>
              </Tabs.List>

              {authError ? (
                <p role="alert" className="mb-3 flex items-start gap-2 text-sm text-danger">
                  <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                  {authError}
                </p>
              ) : null}

              <Tabs.Content value="login" className="space-y-4">
                <form className="space-y-4" onSubmit={handleLogin} noValidate>
                  <Field id="login-email" label="Email">
                    <TextInput
                      id="login-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(event) => setLoginEmail(event.target.value)}
                      aria-required="true"
                    />
                  </Field>
                  <Field id="login-password" label="Password">
                    <TextInput
                      id="login-password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(event) => setLoginPassword(event.target.value)}
                      aria-required="true"
                    />
                  </Field>
                  <Button type="submit" disabled={busy}>
                    <LogIn aria-hidden="true" className="h-4 w-4" />
                    {busy ? "Memproses…" : "Masuk"}
                  </Button>
                </form>
              </Tabs.Content>

              <Tabs.Content value="register" className="space-y-4">
                <form className="space-y-4" onSubmit={handleRegister} noValidate>
                  <Field id="register-name" label="Nama tampilan">
                    <TextInput
                      id="register-name"
                      name="displayName"
                      autoComplete="name"
                      value={registerName}
                      onChange={(event) => setRegisterName(event.target.value)}
                      maxLength={120}
                      aria-required="true"
                    />
                  </Field>
                  <Field id="register-email" label="Email">
                    <TextInput
                      id="register-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={registerEmail}
                      onChange={(event) => setRegisterEmail(event.target.value)}
                      aria-required="true"
                    />
                  </Field>
                  <Field id="register-password" label="Password" hint="Minimal 10 karakter.">
                    <TextInput
                      id="register-password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      value={registerPassword}
                      onChange={(event) => setRegisterPassword(event.target.value)}
                      minLength={10}
                      maxLength={128}
                      aria-required="true"
                    />
                  </Field>
                  <Button type="submit" disabled={busy}>
                    <UserPlus aria-hidden="true" className="h-4 w-4" />
                    {busy ? "Memproses…" : "Daftar"}
                  </Button>
                </form>
              </Tabs.Content>
            </Tabs.Root>

            <div className="mt-5 space-y-1.5 border-t border-line pt-4">
              <Button
                variant="secondary"
                disabled
                aria-describedby="google-signin-help"
                className="w-full sm:w-auto"
              >
                Google Sign-In
              </Button>
              <p id="google-signin-help" className="text-xs text-secondary">
                Belum dikonfigurasi — aktivasi menunggu pendaftaran OAuth oleh Owner. Tidak ada
                login Google yang aktif atau disimulasikan pada Stage 01.
              </p>
            </div>
          </section>

          <p className="text-xs text-secondary">
            Verifikasi email dan reset password tersedia melalui kontrak layanan akun dan kontrak
            pengiriman email. Pengiriman email produksi belum dikonfigurasi; alur lokal diuji
            dengan kotak surat pengujian, bukan email sungguhan.
          </p>
        </div>
      ) : null}

      <section className="rounded-panel border border-line bg-surface p-4 text-sm text-secondary">
        <h3 className="mb-1 text-sm font-semibold text-primary">Keamanan konten Stage 01</h3>
        <p>
          Konten lokal belum dienkripsi E2EE dan tidak diunggah ke server. E2EE, sinkronisasi
          cloud, kolaborasi, dan penyimpanan eksternal baru diimplementasikan setelah stage dan
          review keamanan independen yang relevan.
        </p>
      </section>
    </div>
  );
}
