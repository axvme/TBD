import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { createLocalWorkspaceDatabase, LocalWorkspaceRepository } from "@tbd/local-db";
import {
  createFakeAuthService,
  createTestServices,
  mountApp,
  trackTestDb,
} from "./test-utils";

describe("app shell and guest local mode", () => {
  it("renders accessible shell landmarks, guest mode, and truthful feature status", async () => {
    const services = createTestServices();
    mountApp(services, "/");

    expect(await screen.findByRole("heading", { name: "Ruang kerja lokal", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lewati ke konten utama" })).toHaveAttribute(
      "href",
      "#main-content",
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
    expect(screen.getAllByRole("navigation", { name: /Navigasi utama/ }).length).toBeGreaterThan(0);
    expect(screen.getByText("Mode Tamu (lokal) — tanpa akun")).toBeInTheDocument();

    const footer = screen.getByRole("note", { name: "Status lokal dan ketersediaan fitur" });
    expect(within(footer).getByText("Sinkronisasi cloud belum tersedia")).toBeInTheDocument();
    expect(within(footer).getByText("E2EE belum aktif")).toBeInTheDocument();
    expect(screen.queryByText(/\bSynced\b/)).not.toBeInTheDocument();
    expect(screen.getByText("Google Sign-In: belum dikonfigurasi")).toBeInTheDocument();
    expect(screen.getByText("AI Workspace: belum tersedia")).toBeInTheDocument();

    // Theme toggle button and profile link have accessible names.
    expect(
      screen.getByRole("button", { name: /Ganti ke tema (terang|gelap)/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mode Tamu — buka pengaturan akun/ })).toBeInTheDocument();
  });

  it("saves a guest draft locally, persists it after close/reopen, and keeps content out of logs", async () => {
    const user = userEvent.setup();
    const first = createTestServices();
    const mounted = mountApp(first, "/");

    await user.type(await screen.findByLabelText("Judul catatan"), "Catatan Lokal Pertama");
    await user.type(screen.getByLabelText("Isi catatan"), "Isi sangat rahasia yang tidak boleh masuk log");
    await user.click(screen.getByRole("button", { name: "Simpan draf lokal" }));

    const recentSection = await screen.findByRole("region", { name: "Dokumen lokal terbaru" });
    expect(within(recentSection).getByText("Catatan Lokal Pertama")).toBeInTheDocument();
    expect(screen.getByTestId("local-save-status")).toHaveTextContent("Tersimpan Lokal");
    expect(within(recentSection).getByText(/Plain Text/)).toBeInTheDocument();
    expect(first.sink.serialized()).not.toContain("Isi sangat rahasia");
    expect(first.sink.serialized()).not.toContain("Catatan Lokal Pertama");

    mounted.unmount();
    first.db.close();

    // Reopen the same IndexedDB database to simulate a reload/restart.
    const reopenedDb = createLocalWorkspaceDatabase(first.name);
    trackTestDb(reopenedDb);
    const reopenedServices = {
      ...first,
      db: reopenedDb,
      repository: new LocalWorkspaceRepository(reopenedDb),
    };
    mountApp(reopenedServices, "/");

    expect(await screen.findByText("Catatan Lokal Pertama")).toBeInTheDocument();
    expect(screen.getByText(/Isi sangat rahasia/)).toBeInTheDocument();
  });

  it("validates required draft title without writing to the database", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    mountApp(services, "/");
    await user.click(await screen.findByRole("button", { name: "Simpan draf lokal" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Judul catatan wajib diisi.");
    expect(await services.repository.listDocuments("guest")).toHaveLength(0);
  });

  it("navigates with the desktop sidebar and mobile dialog", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    mountApp(services, "/");

    const desktopNav = await screen.findByRole("navigation", { name: "Navigasi utama" });
    await user.click(within(desktopNav).getByRole("link", { name: "Proyek" }));
    expect(await screen.findByRole("heading", { name: "Proyek lokal", level: 1 })).toBeInTheDocument();
    await user.type(screen.getByLabelText("Nama proyek"), "Proyek Uji");
    await user.click(screen.getByRole("button", { name: "Buat proyek lokal" }));
    expect(await screen.findByText("Proyek Uji")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Buka navigasi" }));
    const dialog = await screen.findByRole("dialog", { name: "Navigasi" });
    expect(within(dialog).getByRole("link", { name: /Favorit/ })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("link", { name: /Pengaturan/ }));
    expect(await screen.findByRole("heading", { name: "Pengaturan", level: 1 })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Navigasi" })).not.toBeInTheDocument();
    });
  });
});

describe("theme foundation", () => {
  it("toggles and persists theme preference across remount", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    const mounted = mountApp(services, "/");

    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe("light");
    });

    await user.click(await screen.findByRole("button", { name: "Ganti ke tema gelap" }));
    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe("dark");
    });
    expect(await services.repository.getPreferences()).toMatchObject({ theme: "dark" });

    mounted.unmount();
    services.db.close();
    const reopenedDb = createLocalWorkspaceDatabase(services.name);
    trackTestDb(reopenedDb);
    const reopenedRepository = new LocalWorkspaceRepository(reopenedDb);
    mountApp(
      {
        ...services,
        db: reopenedDb,
        repository: reopenedRepository,
      },
      "/settings",
    );

    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe("dark");
    });
    await user.click(await screen.findByRole("radio", { name: "Terang" }));
    await waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe("light");
    });
    expect(await reopenedRepository.getPreferences()).toMatchObject({ theme: "light" });
  });
});

describe("account UI and guest-to-account transition", () => {
  it("shows explicit auth tabs, disabled Google Sign-In, and maps login errors", async () => {
    const user = userEvent.setup();
    const services = createTestServices();
    mountApp(services, "/settings");

    await user.click(await screen.findByRole("tab", { name: "Akun" }));
    const googleButton = await screen.findByRole("button", { name: "Google Sign-In" });
    expect(googleButton).toBeDisabled();
    expect(screen.getByText(/Belum dikonfigurasi — aktivasi menunggu pendaftaran OAuth/)).toBeInTheDocument();
    expect(services.sink.serialized()).not.toContain("Not configured");

    await user.type(screen.getByLabelText("Email"), "wrong@example.com");
    await user.type(screen.getByLabelText("Password"), "password-salah-123");
    await user.click(screen.getByRole("button", { name: "Masuk" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Email atau password salah.");

    await user.click(screen.getByRole("tab", { name: "Daftar" }));
    await user.type(screen.getByLabelText("Nama tampilan"), "Pengguna Baru");
    await user.type(screen.getByLabelText("Email"), "baru@example.com");
    await user.type(screen.getByLabelText("Password"), "password-panjang-123");
    await user.click(screen.getByRole("button", { name: "Daftar" }));
    expect(
      await screen.findByText(/Email delivery belum dikonfigurasi di Stage 01/),
    ).toBeInTheDocument();
    expect(services.sink.serialized()).not.toContain("password-panjang-123");
    expect(services.sink.serialized()).not.toContain("baru@example.com");
  });

  it("logs in with the TEST-ONLY auth adapter, shows sessions, and migrates guest data with conflict review", async () => {
    const user = userEvent.setup();
    const authService = createFakeAuthService();
    const services = createTestServices({ authService });

    await services.repository.createDocument("guest", {
      title: "Judul Konflik",
      content: "isi tamu",
    });
    await services.repository.createDocument("account:user-test", {
      title: "Judul Konflik",
      content: "isi akun asli",
    });

    mountApp(services, "/settings");
    await user.click(await screen.findByRole("tab", { name: "Akun" }));
    await user.type(await screen.findByLabelText("Email"), "pengguna@example.com");
    await user.type(screen.getByLabelText("Password"), "password-benar-123");
    await user.click(screen.getByRole("button", { name: "Masuk" }));

    expect(await screen.findByText("pengguna@example.com")).toBeInTheDocument();
    expect(await screen.findByText("Sesi aktif")).toBeInTheDocument();
    expect(await screen.findByText("Aktif")).toBeInTheDocument();
    expect(screen.getByText(/layanan akun lokal berjalan dengan penyimpanan in-memory/)).toBeInTheDocument();

    const reviewButton = await screen.findByRole("button", { name: "Tinjau migrasi data tamu" });
    await waitFor(() => expect(reviewButton).toBeEnabled());
    await user.click(reviewButton);

    const dialog = await screen.findByRole("dialog", { name: "Migrasi data tamu ke akun" });
    expect(await within(dialog).findByText("Konflik terdeteksi (1)")).toBeInTheDocument();
    expect(
      within(dialog).getByLabelText(/Dokumen tamu "Judul Konflik" bertabrakan/),
    ).toBeInTheDocument();

    // No overwrite before explicit confirmation.
    expect(
      (await services.repository.getDocument("account:user-test", (await services.repository.listDocuments("account:user-test"))[0]!.id))
        ?.content,
    ).toBe("isi akun asli");

    await user.click(within(dialog).getByRole("button", { name: "Konfirmasi migrasi" }));
    expect(await within(dialog).findByText("Migrasi selesai")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/1 dokumen dan 0 proyek disalin ke akun ini/),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Tutup" }));

    const accountDocs = await services.repository.listDocuments("account:user-test");
    expect(accountDocs).toHaveLength(2);
    expect(accountDocs.find((doc) => doc.title === "Judul Konflik")?.content).toBe("isi akun asli");
    expect(accountDocs.find((doc) => doc.title === "Judul Konflik (salinan)")?.content).toBe("isi tamu");
    expect(services.sink.serialized()).not.toContain("isi tamu");
    expect(services.sink.serialized()).not.toContain("isi akun asli");

    // Guest source remains on device.
    expect(await services.repository.listDocuments("guest")).toHaveLength(1);
  });

  it("logs out back to guest mode", async () => {
    const user = userEvent.setup();
    const authService = createFakeAuthService();
    const services = createTestServices({ authService });
    mountApp(services, "/settings");
    await user.click(await screen.findByRole("tab", { name: "Akun" }));
    await user.type(await screen.findByLabelText("Email"), "keluar@example.com");
    await user.type(screen.getByLabelText("Password"), "password-benar-123");
    await user.click(screen.getByRole("button", { name: "Masuk" }));
    await user.click(await screen.findByRole("button", { name: "Keluar" }));
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Keluar" })).not.toBeInTheDocument();
    });
    expect(await screen.findByRole("tab", { name: "Masuk" })).toBeInTheDocument();
    expect(authService.calls).toContain("logout");
  });
});
