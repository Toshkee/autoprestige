"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { preparePhoto } from "@/lib/photo-prep";
import { discardUploads, uploadPhoto } from "./actions";

const MAX = 40;

/** A photo the car already has */
export type SavedPhoto = { key: string; src: string; w: number; h: number; blur: string | null };

type Item = {
  id: string;
  /** Storage key once uploaded (or for photos the car already had) */
  key?: string;
  w?: number;
  h?: number;
  blur?: string | null;
  /** What to show: the site address, or the local file while it uploads */
  src: string;
  status: "ready" | "uploading" | "failed";
};

/**
 * The car's photos as an editable list: add from the phone (made small and uploaded
 * right away, in the background), reorder, choose the cover (first), remove.
 * Nothing changes on the site until the car is saved.
 */
export function usePhotos(initial: SavedPhoto[], onChange: () => void) {
  const [items, setItems] = useState<Item[]>(() => initial.map((p) => ({ id: p.key, ...p, status: "ready" })));
  const files = useRef(new Map<string, File>());
  const queue = useRef<string[]>([]);
  const running = useRef(false);
  const alive = useRef(new Set(items.map((i) => i.id)));
  const initialKeys = useRef(new Set(initial.map((p) => p.key)));

  const update = (id: string, patch: Partial<Item>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  // One photo at a time: phones run out of memory resizing several 12 MP photos at once
  const pump = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    while (queue.current.length) {
      const id = queue.current.shift()!;
      const file = files.current.get(id);
      if (!file || !alive.current.has(id)) continue;
      try {
        const photo = await preparePhoto(file);
        const form = new FormData();
        form.set("ext", photo.ext);
        for (const [name, blob] of Object.entries(photo.files)) form.set(name, blob, `${name}.${photo.ext}`);
        const res = await uploadPhoto(form);
        if (!res.key) throw new Error(res.error);
        if (alive.current.has(id)) update(id, { key: res.key, w: photo.w, h: photo.h, blur: photo.blur, status: "ready" });
        else void discardUploads([res.key]); // removed while it was uploading
      } catch {
        if (alive.current.has(id)) update(id, { status: "failed" });
      }
    }
    running.current = false;
  }, []);

  const add = (picked: FileList | null) => {
    if (!picked?.length) return;
    const room = MAX - items.length;
    const added: Item[] = Array.from(picked)
      .filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name))
      .slice(0, Math.max(0, room))
      .map((f) => {
        const id = crypto.randomUUID();
        files.current.set(id, f);
        alive.current.add(id);
        queue.current.push(id);
        return { id, src: URL.createObjectURL(f), status: "uploading" as const };
      });
    if (!added.length) return;
    setItems((list) => [...list, ...added]);
    onChange();
    void pump();
  };

  const remove = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    alive.current.delete(id);
    if (item.src.startsWith("blob:")) URL.revokeObjectURL(item.src);
    // Uploaded in this visit and not saved yet: delete its files now
    if (item.key && !initialKeys.current.has(item.key)) void discardUploads([item.key]);
    setItems((list) => list.filter((i) => i.id !== id));
    onChange();
  };

  const move = (id: string, to: number) => {
    setItems((list) => {
      const from = list.findIndex((i) => i.id === id);
      if (from < 0 || to < 0 || to >= list.length) return list;
      const next = [...list];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });
    onChange();
  };

  const retry = (id: string) => {
    update(id, { status: "uploading" });
    queue.current.push(id);
    void pump();
  };

  // Let go of the picked files when leaving the page
  useEffect(() => {
    const list = files.current;
    return () => list.clear();
  }, []);

  return {
    items,
    add,
    remove,
    move,
    retry,
    uploading: items.filter((i) => i.status === "uploading").length,
    failed: items.filter((i) => i.status === "failed").length,
    /** What the form sends: ready photos in order (first = cover) */
    value: JSON.stringify(items.filter((i) => i.status === "ready").map((i) => ({ key: i.key, w: i.w, h: i.h, blur: i.blur }))),
  };
}

export function PhotoManager({ photos, error }: { photos: ReturnType<typeof usePhotos>; error?: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const { items } = photos;
  const index = items.findIndex((i) => i.id === selected);
  const current = index >= 0 ? items[index] : null;

  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between text-[10px] font-semibold tracking-[0.18em] text-mute uppercase">
        Fotografije <span className="font-normal tracking-normal normal-case tabular-nums">{items.length} / {MAX}</span>
      </legend>
      <input type="hidden" name="photos" value={photos.value} />
      <p className="mt-1.5 text-[13px] text-mute">Prva je naslovna. Dodirnite fotografiju da je pomjerite ili uklonite.</p>

      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(selected === item.id ? null : item.id)}
            aria-pressed={selected === item.id}
            aria-label={`Fotografija ${i + 1}${i === 0 ? " (naslovna)" : ""}`}
            className={`relative aspect-[4/5] overflow-hidden rounded-ui bg-steel transition ${
              selected === item.id ? "outline-2 outline-offset-2 outline-fg" : ""
            }`}
          >
            {item.src.startsWith("blob:") ? (
              // eslint-disable-next-line @next/next/no-img-element -- local file preview, not a site image
              <img src={item.src} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <Image src={item.src} alt="" fill sizes="(min-width: 640px) 20vw, 33vw" className="object-cover" />
            )}
            {item.status !== "ready" && (
              <span className="absolute inset-0 grid place-items-center bg-black/55 text-xs font-medium">
                {item.status === "uploading" ? (
                  <span className="size-6 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-label="Šalje se" />
                ) : (
                  <span className="bg-sold px-2 py-0.5 text-white">Nije poslato</span>
                )}
              </span>
            )}
            {i === 0 && (
              <span className="absolute bottom-0 left-0 bg-fg px-2 py-1 text-[9px] font-semibold tracking-[0.14em] text-night uppercase">Naslovna</span>
            )}
          </button>
        ))}

        {items.length < MAX && (
          <label className="grid aspect-[4/5] cursor-pointer place-items-center rounded-ui border border-dashed border-line-2 text-center text-[13px] text-fg/80 transition-colors hover:border-fg has-[:focus-visible]:border-fg">
            <span>
              <span className="block text-3xl leading-none font-light">+</span>
              <span className="mt-1 block">Dodaj</span>
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                photos.add(e.target.files);
                e.target.value = ""; // allow picking the same photo again
              }}
            />
          </label>
        )}
      </div>

      {current && (
        <div className="mt-3 flex flex-wrap gap-2 rounded-ui border border-line bg-coal p-2">
          {current.status === "failed" && <Tool onClick={() => photos.retry(current.id)}>Pošalji ponovo</Tool>}
          <Tool disabled={index === 0} onClick={() => photos.move(current.id, 0)}>
            Naslovna
          </Tool>
          <Tool disabled={index === 0} onClick={() => photos.move(current.id, index - 1)} label="Pomjeri lijevo">
            ←
          </Tool>
          <Tool disabled={index === items.length - 1} onClick={() => photos.move(current.id, index + 1)} label="Pomjeri desno">
            →
          </Tool>
          <Tool
            danger
            onClick={() => {
              photos.remove(current.id);
              setSelected(null);
            }}
          >
            Ukloni
          </Tool>
        </div>
      )}

      {(error || photos.failed > 0) && (
        <p className="mt-2 text-sm text-[#ff6b66]" role="alert">
          {error ?? (photos.failed === 1 ? "Jedna fotografija nije poslata: dodirnite je i izaberite „Pošalji ponovo“." : `${photos.failed} fotografija nije poslato: dodirnite ih i izaberite „Pošalji ponovo“.`)}
        </p>
      )}
    </fieldset>
  );
}

function Tool({ children, onClick, disabled, danger, label }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; danger?: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`h-10 min-w-10 flex-1 rounded-[7px] px-3 text-[13px] font-medium transition-colors disabled:opacity-35 ${
        danger ? "bg-sold/15 text-[#ff6b66] hover:bg-sold/25" : "bg-steel hover:bg-line-2"
      }`}
    >
      {children}
    </button>
  );
}
