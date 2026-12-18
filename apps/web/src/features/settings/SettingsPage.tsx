import * as Tabs from "@radix-ui/react-tabs";
import type { ThemeMode } from "@tbd/contracts";
import { useAppServices } from "../../services/context";
import { useThemeStore } from "../../stores/theme-store";
import { AccountPanel } from "./AccountPanel";

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string }> = [
  { value: "system", label: "Sistem" },
  { value: "light", label: "Terang" },
  { value: "dark", label: "Gelap" },
];

const DATA_STATUS: Array<{ label: string; value: string }> = [
  { label: "Penyimpanan lokal", value: "IndexedDB via Dexie (perangkat ini)" },
  { label: "Enkripsi konten (E2EE)", value: "Belum aktif — dijadwalkan Stage 03" },
  { label: "Unggah konten ke server", value: "Tidak dilakukan pada Stage 01" },
  { label: "Sinkronisasi cloud", value: "Belum tersedia" },
  { label: "Kolaborasi", value: "Belum tersedia" },
  { label: "Penyimpanan eksternal", value: "Belum tersedia" },
  { label: "AI Workspace", value: "Belum tersedia" },
  { label: "Google Sign-In", value: "Belum dikonfigurasi" },
  { label: "Email delivery", value: "Belum dikonfigurasi" },
  { label: "Layanan akun", value: "Adapter lokal in-memory (bukan penyimpanan produksi)" },
];

function ThemeSection() {
  const { repository, logger } = useAppServices();
  const mode = useThemeStore((state) => state.mode);
  const resolved = useThemeStore((state) => state.resolved);
  const setMode = useThemeStore((state) => state.setMode);

  const handleChange = (value: ThemeMode) => {
    void setMode(value, repository).catch((error: unknown) => {
      logger.warn("theme.save_failed", { error });
    });
  };

  return (
    <section className="space-y-4 rounded-panel border border-line bg-surface p-4 sm:p-5">
      <div className="space-y-1">
        <h2 className="text-base font-semibold">Tampilan</h2>
        <p className="text-sm text-secondary">
          Pilih tema terang, gelap, atau ikuti preferensi sistem. Preferensi disimpan lokal di
          IndexedDB perangkat ini.
        </p>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-primary">Tema</legend>
        <div className="flex flex-wrap gap-2">
          {THEME_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-control border border-line bg-app px-3 text-sm text-primary"
            >
              <input
                type="radio"
                name="theme"
                value={option.value}
                checked={mode === option.value}
                onChange={() => handleChange(option.value)}
                className="h-4 w-4"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
        <p role="status" className="text-xs text-secondary">
          Tema aktif: {resolved === "dark" ? "Gelap" : "Terang"} (pilihan:{" "}
          {THEME_OPTIONS.find((option) => option.value === mode)?.label ?? mode})
        </p>
      </fieldset>
    </section>
  );
}

function DataPanel() {
  return (
    <section className="space-y-4 rounded-panel border border-line bg-surface p-4 sm:p-5">
      <div className="space-y-1">
        <h2 className="text-base font-semibold">Data dan keamanan lokal</h2>
        <p className="text-sm text-secondary">
          Data workspace disimpan di IndexedDB pada perangkat ini dan tetap tersedia setelah reload
          atau restart browser. Menghapus data situs di browser akan menghapus data lokal tersebut.
        </p>
      </div>
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        {DATA_STATUS.map((item) => (
          <div key={item.label} className="contents">
            <dt className="font-medium text-primary">{item.label}</dt>
            <dd className="text-secondary">{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="rounded-control border border-line bg-app p-3 text-xs text-secondary">
        Stage 01 tidak memiliki kriptografi E2EE, cloud sync, maupun integrasi provider. Jangan
        menyimpan rahasia produksi di data lokal sampai enkripsi dan review keamanan tersedia.
      </p>
    </section>
  );
}

export function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">Pengaturan</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Pengaturan</h1>
        <p className="max-w-2xl text-sm text-secondary">
          Atur tampilan, akun dan sesi lokal, serta lihat status keamanan data secara transparan.
        </p>
      </section>

      <Tabs.Root defaultValue="tampilan">
        <Tabs.List
          aria-label="Bagian pengaturan"
          className="mb-5 flex flex-wrap gap-1 border-b border-line"
        >
          <Tabs.Trigger
            value="tampilan"
            className="min-h-10 px-3 text-sm text-secondary data-[state=active]:border-b-2 data-[state=active]:border-accent data-[state=active]:font-medium data-[state=active]:text-primary"
          >
            Tampilan
          </Tabs.Trigger>
          <Tabs.Trigger
            value="akun"
            className="min-h-10 px-3 text-sm text-secondary data-[state=active]:border-b-2 data-[state=active]:border-accent data-[state=active]:font-medium data-[state=active]:text-primary"
          >
            Akun
          </Tabs.Trigger>
          <Tabs.Trigger
            value="data"
            className="min-h-10 px-3 text-sm text-secondary data-[state=active]:border-b-2 data-[state=active]:border-accent data-[state=active]:font-medium data-[state=active]:text-primary"
          >
            Data &amp; Keamanan
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="tampilan">
          <ThemeSection />
        </Tabs.Content>
        <Tabs.Content value="akun">
          <AccountPanel />
        </Tabs.Content>
        <Tabs.Content value="data">
          <DataPanel />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
