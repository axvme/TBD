import { Construction } from "lucide-react";

export interface PlaceholderPageProps {
  title: string;
  eyebrow: string;
  description: string;
  notes: string[];
}

export function PlaceholderPage({ title, eyebrow, description, notes }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2">
        <p className="text-sm font-medium text-accent">{eyebrow}</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="text-sm text-secondary">{description}</p>
      </section>
      <section className="rounded-panel border border-line bg-surface p-5">
        <div className="flex items-start gap-3">
          <Construction aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
          <div className="space-y-2">
            <h2 className="text-base font-semibold">Belum tersedia di Stage 01</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-secondary">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
