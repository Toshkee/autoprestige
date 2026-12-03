"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fmtKm, fmtPrice } from "@/lib/format";
import { photoAsJpeg } from "@/lib/share/images";
import type { ShareCarData } from "@/lib/share/types";
import { CheckIcon, CloseIcon, ShareIcon } from "./icons";

type Option = "photos" | "pdf" | "link" | "invite";

/** The gallery's share icon opens the same sheet */
export const openShare = () => window.dispatchEvent(new Event("ap:share"));

/**
 * "Podijeli" on a car: pick what to send (photos, a PDF spec sheet, the car's link, a link to the
 * whole offer), then the phone's own share menu opens with all of it.
 *
 * Phones only allow the share menu straight after a tap, so the photos and the PDF are prepared in
 * the background while the options are picked; the button waits for them instead of the tap.
 */
export function ShareCar({ car }: { car: ShareCarData }) {
  const [open, setOpen] = useState(false);
  const prep = usePreparedFiles(car);
  const { start } = prep;

  useEffect(() => {
    const onOpen = () => {
      setOpen(true);
      start("photos");
    };
    window.addEventListener("ap:share", onOpen);
    return () => window.removeEventListener("ap:share", onOpen);
  }, [start]);

  return (
    <>
      <button
        type="button"
        onClick={openShare}
        className="press inline-flex h-10 items-center gap-2 rounded-ui border border-line-2 px-4 text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors hover:border-fg"
      >
        <ShareIcon width={16} height={16} /> Podijeli
      </button>
      {open && <ShareSheet car={car} prep={prep} onClose={() => setOpen(false)} />}
    </>
  );
}

function ShareSheet({ car, prep, onClose }: { car: ShareCarData; prep: ReturnType<typeof usePreparedFiles>; onClose: () => void }) {
  const [picked, setPicked] = useState<Record<Option, boolean>>({ photos: true, pdf: false, link: true, invite: false });
  const [note, setNote] = useState<string | null>(null);
  const name = `${car.make} ${car.model}`;

  // Escape closes; the page behind doesn't scroll
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = before;
    };
  }, [onClose]);

  const toggle = (o: Option) => {
    const on = !picked[o];
    setPicked({ ...picked, [o]: on });
    setNote(null);
    if (on && (o === "photos" || o === "pdf")) prep.start(o);
  };

  const waiting = (picked.photos && !prep.ready.photos) || (picked.pdf && !prep.ready.pdf);
  const failed = (picked.photos && prep.failed.photos) || (picked.pdf && prep.failed.pdf);
  const nothing = !Object.values(picked).some(Boolean);

  const share = () => {
    const origin = window.location.origin;
    const carUrl = `${origin}/vozila/${car.slug}`;
    const text = [
      `${name} · ${car.year} · ${fmtKm(car.km)} · ${car.hp} KS`,
      car.sold ? "Prodato" : `${fmtPrice(car.price)}${car.coming ? " · U dolasku" : ""}`,
      picked.link ? carUrl : "",
      picked.invite ? `Pogledajte cijelu ponudu Auto Prestige, Podgorica: ${origin}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const files = [...(picked.photos ? prep.files.photos : []), ...(picked.pdf && prep.files.pdf ? [prep.files.pdf] : [])];
    const links = picked.link || picked.invite;

    // Some apps (WhatsApp on iPhone) drop the text when pictures come with it,
    // so the text also goes to the clipboard, ready to paste.
    if (files.length && links) navigator.clipboard?.writeText(text).catch(() => {});

    if (files.length && navigator.canShare?.({ files })) {
      navigator
        .share({ files, text, title: name })
        .then(() => setNote(links ? "Poslato. Link je i kopiran — zalijepite ga ako nije stigao." : "Poslato."))
        .catch(() => {});
      return;
    }
    if (files.length) {
      // Computers that can't share files: download them instead
      for (const f of files) download(f);
      setNote(`Preuzeto: ${files.length} ${files.length === 1 ? "fajl" : "fajla"}${links ? ", tekst s linkom je kopiran" : ""}.`);
      return;
    }
    if (navigator.share) {
      navigator.share({ text, title: name }).catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(text).then(
      () => setNote("Kopirano — zalijepite gdje želite."),
      () => setNote("Kopiranje nije uspjelo, pokušajte ponovo."),
    );
  };

  const options: { id: Option; label: string; hint: string }[] = [
    { id: "photos", label: `Fotografije (${car.photos.length})`, hint: "Šalju se kao slike" },
    { id: "pdf", label: "PDF dokument", hint: "Jedna strana: fotografije, podaci i cijena" },
    { id: "link", label: "Direktan link", hint: "Otvara ovo vozilo na sajtu" },
    { id: "invite", label: "Pozivnica za Auto Prestige", hint: "Link do cijele ponude" },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-8" role="dialog" aria-modal="true" aria-label="Podijeli vozilo">
      <button type="button" aria-label="Zatvori" onClick={onClose} className="absolute inset-0 animate-fade bg-black/70" />
      <div className="relative flex max-h-[calc(100svh-24px)] w-full animate-[bar-in_0.34s_cubic-bezier(0.22,1,0.36,1)_both] flex-col overflow-hidden rounded-t-card border-t border-line-2 bg-coal sm:max-w-md sm:animate-fade-up sm:rounded-card sm:border">
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 pt-5 pb-4">
          <div className="min-w-0">
            <p className="eyebrow">Podijeli</p>
            <p className="display mt-2 truncate pb-[0.12em] text-[20px] leading-none">{car.model}</p>
            <p className="mt-1.5 text-[13px] text-mute">
              {car.make} · {car.year}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Zatvori" className="press -mr-2 grid size-10 flex-none place-items-center text-mute hover:text-fg">
            <CloseIcon width={20} height={20} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {options.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-center gap-4 border-b border-line px-5 py-4 transition-colors hover:bg-steel">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">{o.label}</span>
                <span className="block text-xs text-mute">{o.hint}</span>
              </span>
              <input type="checkbox" checked={picked[o.id]} onChange={() => toggle(o.id)} className="peer sr-only" />
              <span
                aria-hidden
                className="grid size-6 flex-none place-items-center rounded-[6px] border border-line-2 text-night transition-colors peer-checked:border-fg peer-checked:bg-fg peer-focus-visible:outline-2 peer-focus-visible:outline-fg"
              >
                {picked[o.id] && <CheckIcon width={16} height={16} />}
              </span>
            </label>
          ))}
          {note && (
            <p className="px-5 pt-4 text-sm text-fg/80" role="status">
              {note}
            </p>
          )}
        </div>

        <div className="px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))]">
          <button type="button" onClick={share} disabled={waiting || nothing || failed} className="btn btn-primary w-full disabled:opacity-50">
            {failed ? "Priprema nije uspjela" : waiting ? "Pripremam…" : (
              <>
                <ShareIcon /> Podijeli
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** The photos (as JPEG) and the PDF, made once per car and kept while the page is open */
function usePreparedFiles(car: ShareCarData) {
  const started = useRef<Partial<Record<"photos" | "pdf", boolean>>>({});
  const [files, setFiles] = useState<{ photos: File[]; pdf?: File }>({ photos: [] });
  const [ready, setReady] = useState({ photos: false, pdf: false });
  const [failed, setFailed] = useState({ photos: false, pdf: false });
  const base = `Auto-Prestige-${`${car.make}-${car.model}-${car.year}`.replace(/[^A-Za-z0-9]+/g, "-")}`;

  const jpegs = useRef<Promise<Blob[]> | null>(null);

  const start = useCallback((what: "photos" | "pdf") => {
    const loadJpegs = () => (jpegs.current ??= Promise.all(car.photos.map((p) => photoAsJpeg(p))));
    if (started.current[what]) return;
    started.current[what] = true;
    setFailed((f) => ({ ...f, [what]: false }));
    const job =
      what === "photos"
        ? loadJpegs().then((blobs) => {
            const photos = blobs.map((b, i) => new File([b], `${base}-${i + 1}.jpg`, { type: "image/jpeg" }));
            setFiles((f) => ({ ...f, photos }));
          })
        : Promise.all([import("@/lib/share/pdf"), loadJpegs()]).then(async ([{ carPdf }, blobs]) => {
            const url = `${window.location.origin}/vozila/${car.slug}`;
            const pdf = await carPdf({ car, url, photos: blobs });
            setFiles((f) => ({ ...f, pdf: new File([pdf], `${base}.pdf`, { type: "application/pdf" }) }));
          });
    job.then(
      () => setReady((r) => ({ ...r, [what]: true })),
      () => {
        started.current[what] = false; // a later tap tries again
        setFailed((f) => ({ ...f, [what]: true }));
      },
    );
  }, [car, base]);

  return { start, files, ready, failed };
}

function download(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
