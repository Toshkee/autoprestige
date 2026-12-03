"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, useTransition } from "react";
import { BADGES, BODIES, DRIVES, FUELS, TRANSMISSIONS } from "@/lib/cars";
import { type SaveState, addCar, removeCar, saveCar } from "./actions";
import { PhotoManager, type SavedPhoto, usePhotos } from "./PhotoManager";

/** The car as the form starts with it (empty for a new car) */
export type FormCar = {
  slug: string | null;
  make: string;
  model: string;
  year: number | null;
  km: number | null;
  hp: number | null;
  engine: string;
  fuel: string;
  transmission: string | null;
  body: string;
  drive: string | null;
  color: string | null;
  price: number | null;
  sold: boolean;
  coming: boolean;
  badge: string | null;
  description: string | null;
  photos: SavedPhoto[];
};

const COLORS = ["Bijela", "Crna", "Siva", "Srebrna", "Plava", "Crvena", "Zelena", "Bež", "Smeđa", "Žuta", "Narandžasta"];
const num = (n: number | null) => (n === null ? "" : n.toLocaleString("de-DE"));

export function CarForm({ car, makes, added }: { car: FormCar; makes: string[]; added?: boolean }) {
  const action = car.slug ? saveCar.bind(null, car.slug) : addCar;
  const [state, formAction, saving] = useActionState<SaveState, FormData>(action, {});
  const [dirty, setDirty] = useState(false);
  const touch = () => setDirty(true);
  const photos = usePhotos(car.photos, touch);
  const [deleting, startDelete] = useTransition();
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState(state.saved);

  // Just saved: nothing unsaved any more
  if (state.saved !== savedAt) {
    setSavedAt(state.saved);
    setDirty(false);
  }

  // Leaving with unsaved changes asks first
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const e = state.errors ?? {};
  const busy = saving || photos.uploading > 0;

  return (
    <form
      // Sent by hand, not with action={...}: React clears a form after its action runs,
      // which would wipe everything typed when there is a mistake to fix
      onSubmit={(ev) => {
        ev.preventDefault();
        const data = new FormData(ev.currentTarget);
        startTransition(() => formAction(data));
      }}
      onChange={touch}
      className="grid gap-8 pb-28"
      noValidate
    >
      {added && !dirty && (
        <p role="status" className="rounded-ui border border-ok/40 bg-ok/10 px-4 py-3 text-sm">
          Vozilo je dodato i već je na sajtu.
        </p>
      )}

      <Choice
        name="status"
        label="Status"
        value={car.sold ? "sold" : car.coming ? "coming" : "sale"}
        options={[["sale", "U ponudi"], ["coming", "U dolasku"], ["sold", "Prodato"]]}
        big
      />

      <div className="grid grid-cols-2 gap-x-3 gap-y-5">
        <Field name="make" label="Marka" value={car.make} error={e.make} list="makes" />
        <datalist id="makes">
          {makes.map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
        <Field name="model" label="Model" value={car.model} error={e.model} hint="npr. Golf 8 GTI" />
        <Field name="year" label="Godište" value={car.year ? String(car.year) : ""} error={e.year} numeric />
        <Field name="km" label="Kilometraža" value={num(car.km)} error={e.km} numeric suffix="km" />
        <Field name="hp" label="Snaga" value={car.hp ? String(car.hp) : ""} error={e.hp} numeric suffix="KS" />
        <Field name="engine" label="Motor" value={car.engine} error={e.engine} hint="npr. 2.0 TDI" />
        <div className="col-span-2">
          <Field name="price" label="Cijena" value={num(car.price)} error={e.price} numeric suffix="€" hint="Prazno = „Cijena na upit“" />
        </div>
      </div>

      <Choice name="fuel" label="Gorivo" value={car.fuel} options={FUELS.map((f) => [f, f])} error={e.fuel} />
      <Choice name="transmission" label="Mjenjač" value={car.transmission ?? ""} options={[...TRANSMISSIONS.map((t) => [t, t] as [string, string]), ["", "Nije navedeno"]]} />
      <Choice name="body" label="Karoserija" value={car.body} options={BODIES.map((b) => [b, b])} error={e.body} />
      <Choice name="drive" label="Pogon" value={car.drive ?? ""} options={[...DRIVES.map((d) => [d, d] as [string, string]), ["", "Nije navedeno"]]} />

      <div className="grid grid-cols-2 gap-3">
        <Field name="color" label="Boja" value={car.color ?? ""} error={e.color} list="colors" />
        <datalist id="colors">
          {COLORS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <Choice name="badge" label="Oznaka na slici" value={car.badge ?? ""} options={[["", "Bez oznake"], ...BADGES.map((b) => [b, b] as [string, string])]} />

      <label className="grid gap-2">
        <Label>Opis</Label>
        <textarea
          name="description"
          defaultValue={car.description ?? ""}
          rows={5}
          maxLength={2000}
          placeholder="Oprema, stanje, servisna istorija…"
          className="w-full resize-y rounded-ui border border-line-2 bg-coal px-4 py-3 text-base leading-relaxed outline-none transition-colors placeholder:text-dim focus:border-fg"
        />
        {e.description && <Problem>{e.description}</Problem>}
      </label>

      <PhotoManager photos={photos} error={e.photos} />

      {car.slug && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          <Link href={`/vozila/${car.slug}`} target="_blank" className="text-[11px] font-semibold tracking-[0.14em] uppercase underline-offset-4 hover:underline">
            Pogledaj na sajtu ↗
          </Link>
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              if (!confirm(`Obrisati ${car.make} ${car.model}? Vozilo i njegove fotografije nestaju sa sajta i ne mogu se vratiti.`)) return;
              startDelete(async () => {
                setDeleteError(null);
                const res = await removeCar(car.slug!);
                if (res?.error) setDeleteError(res.error);
              });
            }}
            className="h-10 rounded-ui border border-sold/50 px-4 text-[11px] font-semibold tracking-[0.14em] text-[#ff6b66] uppercase transition-colors hover:bg-sold hover:text-white disabled:opacity-50"
          >
            {deleting ? "Brisanje…" : "Obriši vozilo"}
          </button>
          {deleteError && <Problem>{deleteError}</Problem>}
        </div>
      )}

      {/* Save bar, always in reach of the thumb */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line-2 bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-gutter py-3">
          <p className="min-w-0 flex-1 text-[13px] leading-snug" role="status">
            {photos.uploading > 0 ? (
              <span className="text-mute">Šalju se fotografije ({photos.uploading})…</span>
            ) : state.error && !saving ? (
              <span className="text-[#ff6b66]">{state.error}</span>
            ) : state.saved && !dirty ? (
              <span className="text-ok">Sačuvano. Već je na sajtu.</span>
            ) : dirty ? (
              <span className="text-mute">Ima nesačuvanih izmjena</span>
            ) : null}
          </p>
          <button type="submit" disabled={busy} className="btn btn-primary h-12 flex-none px-7 disabled:opacity-50">
            {saving ? "Čuva se…" : car.slug ? "Sačuvaj" : "Dodaj vozilo"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-[10px] font-semibold tracking-[0.18em] text-mute uppercase">{children}</span>;
}

function Problem({ children }: { children: React.ReactNode }) {
  return <span className="text-[13px] text-[#ff6b66]">{children}</span>;
}

function Field({
  name, label, value, error, hint, numeric, suffix, list,
}: {
  name: string; label: string; value: string; error?: string; hint?: string; numeric?: boolean; suffix?: string; list?: string;
}) {
  return (
    <label className="grid min-w-0 content-start gap-2">
      <Label>{label}</Label>
      <span className="relative flex">
        <input
          name={name}
          defaultValue={value}
          inputMode={numeric ? "numeric" : undefined}
          autoComplete="off"
          list={list}
          aria-invalid={Boolean(error)}
          className={`h-12 w-full min-w-0 rounded-ui border border-line-2 bg-coal pl-4 text-base outline-none transition-colors focus:border-fg aria-invalid:border-sold ${suffix ? "pr-12" : "pr-4"} ${numeric ? "tabular-nums" : ""}`}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-mute">{suffix}</span>}
      </span>
      {error ? <Problem>{error}</Problem> : hint && <span className="text-[12px] text-dim">{hint}</span>}
    </label>
  );
}

/** Square choices (radio buttons): the chosen one is filled */
function Choice({
  name, label, value, options, error, big,
}: {
  name: string; label: string; value: string; options: [string, string][]; error?: string; big?: boolean;
}) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2">
        <Label>{label}</Label>
      </legend>
      <div className={big ? "grid grid-cols-3" : "flex flex-wrap gap-2"}>
        {options.map(([v, text]) => (
          <label key={v || "none"} className="cursor-pointer">
            <input type="radio" name={name} value={v} defaultChecked={value === v} className="peer sr-only" />
            <span
              className={`flex items-center justify-center rounded-ui border border-line-2 text-fg/80 transition-colors peer-checked:border-fg peer-checked:bg-fg peer-checked:font-semibold peer-checked:text-night peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-fg hover:border-fg ${
                big ? "h-12 px-1 text-[11px] tracking-[0.12em] uppercase sm:text-[12px]" : "h-10 px-3.5 text-[13px]"
              }`}
            >
              {text}
            </span>
          </label>
        ))}
      </div>
      {error && <Problem>{error}</Problem>}
    </fieldset>
  );
}
