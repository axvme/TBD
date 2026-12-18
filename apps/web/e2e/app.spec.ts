import { expect, test, type Page } from "@playwright/test";

const API_ORIGIN = "http://127.0.0.1:3001";

async function noHorizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

test("guest local draft persists across reload and layout works on desktop, tablet, and mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Ruang kerja lokal", level: 1 })).toBeVisible();
  await expect(page.getByText("Mode Tamu (lokal) — tanpa akun")).toBeVisible();

  // Skip link is the first keyboard stop.
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Lewati ke konten utama");

  const title = `Catatan E2E ${Date.now()}`;
  await page.getByLabel("Judul catatan").fill(title);
  await page.getByLabel("Isi catatan").fill("Isi rahasia E2E lokal");
  await page.getByRole("button", { name: "Simpan draf lokal" }).click();
  await expect(page.getByTestId("local-save-status")).toHaveText("Tersimpan Lokal");
  await expect(
    page.locator('section[aria-labelledby="recent-documents-heading"]').getByText(title),
  ).toBeVisible();
  await expect(page.getByText(/Sinkronisasi cloud belum tersedia/)).toBeVisible();
  await expect(page.getByText(/E2EE belum aktif/)).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  // Reload proves IndexedDB persistence.
  await page.reload();
  await expect(page.getByText(title)).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  // Mobile viewport and navigation dialog.
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.getByRole("heading", { name: "Ruang kerja lokal" })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Buka navigasi" }).click();
  const dialog = page.getByRole("dialog", { name: "Navigasi" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: /Pengaturan/ }).click();
  await expect(page.getByRole("heading", { name: "Pengaturan", level: 1 })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Navigasi" })).toBeHidden();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);

  // Tablet viewport.
  await page.setViewportSize({ width: 820, height: 1180 });
  await expect(page.getByRole("heading", { name: "Pengaturan", level: 1 })).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBeLessThanOrEqual(1);
});

test("theme preference is saved locally and restored after reload", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("radio", { name: "Gelap" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Gelap" })).toBeChecked();
  await page.getByRole("button", { name: "Ganti ke tema terang" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("account session, guest-to-account migration, and logout work against the local Fastify API", async ({
  page,
  request,
}) => {
  const unique = Date.now();
  const email = `e2e-${unique}@example.com`;
  const password = `password-e2e-${unique}`;
  const displayName = `Pengguna E2E ${unique}`;

  // Register and verify through the local API using the dev-only mailbox.
  const register = await request.post(`${API_ORIGIN}/api/auth/register`, {
    data: { email, password, displayName },
  });
  expect(register.status()).toBe(201);
  const mailbox = await request.get(`${API_ORIGIN}/api/dev/mailbox`);
  expect(mailbox.ok()).toBe(true);
  const messages = (await mailbox.json()).messages as Array<{
    to: string;
    purpose: string;
    token: string;
  }>;
  const verification = messages.find((item) => item.to === email && item.purpose === "verify-email");
  expect(verification).toBeTruthy();
  const verify = await request.post(`${API_ORIGIN}/api/auth/verify-email`, {
    data: { token: verification!.token },
  });
  expect(verify.ok()).toBe(true);

  // Create guest data first.
  await page.goto("/");
  const guestTitle = `Draf Tamu E2E ${unique}`;
  await page.getByLabel("Judul catatan").fill(guestTitle);
  await page.getByLabel("Isi catatan").fill("Isi draf tamu sebelum migrasi");
  await page.getByRole("button", { name: "Simpan draf lokal" }).click();
  await expect(page.getByText(guestTitle)).toBeVisible();

  // Login in the real UI against the real local API.
  await page.goto("/settings");
  await page.getByRole("tab", { name: "Akun" }).click();
  await expect(page.getByRole("button", { name: "Google Sign-In" })).toBeDisabled();
  await expect(page.getByText(/Belum dikonfigurasi — aktivasi menunggu pendaftaran OAuth/)).toBeVisible();
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sesi aktif" })).toBeVisible();
  await expect(page.getByText("Aktif", { exact: true })).toBeVisible();

  // Migrate guest draft with explicit confirmation.
  const review = page.getByRole("button", { name: "Tinjau migrasi data tamu" });
  await expect(review).toBeEnabled();
  await review.click();
  const dialog = page.getByRole("dialog", { name: "Migrasi data tamu ke akun" });
  await expect(dialog.getByText(/Data tamu di perangkat ini: 1 dokumen/)).toBeVisible();
  await expect(dialog.getByText("Tidak ada konflik yang terdeteksi.")).toBeVisible();
  await dialog.getByRole("button", { name: "Konfirmasi migrasi" }).click();
  const doneDialog = page.getByRole("dialog", { name: "Migrasi selesai" });
  await expect(doneDialog).toBeVisible();
  await expect(doneDialog.getByText(/1 dokumen dan 0 proyek disalin/)).toBeVisible();
  await doneDialog.getByRole("button", { name: "Tutup", exact: true }).click();

  // Account scope now has the migrated draft; reload restores the session cookie and data.
  await page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Beranda" }).click();
  await expect(page.getByText(guestTitle)).toBeVisible();
  await expect(page.getByText(new RegExp(`Masuk sebagai ${displayName}`))).toBeVisible();
  await page.reload();
  await expect(page.getByText(guestTitle)).toBeVisible();
  await expect(page.getByText(new RegExp(`Masuk sebagai ${displayName}`))).toBeVisible();

  // Logout returns to guest mode; the original guest copy is still present.
  await page.goto("/settings");
  await page.getByRole("tab", { name: "Akun" }).click();
  await page.getByRole("button", { name: "Keluar" }).click();
  await expect(page.getByRole("tab", { name: "Masuk" })).toBeVisible();
  await page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Beranda" }).click();
  await expect(page.getByText("Mode Tamu (lokal) — tanpa akun")).toBeVisible();
  await expect(page.getByText(guestTitle)).toBeVisible();
});
