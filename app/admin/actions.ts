"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  type CarFields,
  createCar,
  deleteCar,
  discardPhotos,
  parseCarForm,
  type Status,
  moveFeatured,
  setFeatured,
  setStatus,
  storePhoto,
  updateCar,
} from "@/lib/admin-cars";
import { logIn, logOut, requireAdmin } from "@/lib/auth";

// Every action except login starts with requireAdmin(): the check runs on the server
// for each request, so nothing here can be used without being logged in.

export async function login(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const password = String(form.get("password") ?? "");
  if (!password) return { error: "Upišite lozinku." };
  const res = await logIn(password);
  if ("error" in res) return { error: res.error };
  redirect("/admin");
}

export async function logout() {
  await requireAdmin();
  await logOut();
  redirect("/admin/prijava");
}

export type SaveState = {
  saved?: number;
  error?: string;
  errors?: Partial<Record<keyof CarFields | "photos", string>>;
};

const SAVE_FAILED = "Čuvanje nije uspjelo. Provjerite internet i pokušajte ponovo.";

function problems(errors: SaveState["errors"] & object): SaveState {
  const others = Object.keys(errors).some((k) => k !== "photos");
  const error = !errors.photos ? "Provjerite označena polja." : others ? "Dodajte fotografije i provjerite označena polja." : errors.photos;
  return { error, errors };
}

/** Shows the change on the site and in the admin on the next view */
const refresh = () => revalidatePath("/", "layout");

export async function saveCar(slug: string, _prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return problems(parsed.errors);
  try {
    const res = await updateCar(slug, parsed.data, parsed.photos);
    if (!res.ok) return { error: res.error };
  } catch {
    return { error: SAVE_FAILED };
  }
  refresh();
  return { saved: Date.now() };
}

export async function addCar(_prev: SaveState, form: FormData): Promise<SaveState> {
  await requireAdmin();
  const parsed = parseCarForm(form);
  if ("errors" in parsed) return problems(parsed.errors);
  let slug: string;
  try {
    const res = await createCar(parsed.data, parsed.photos);
    if (!res.ok) return { error: res.error };
    slug = res.slug;
  } catch {
    return { error: SAVE_FAILED };
  }
  refresh();
  redirect(`/admin/vozila/${slug}?dodato=1`);
}

export async function changeStatus(slug: string, status: Status): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    if (!(await setStatus(slug, status))) return { error: "Ovo vozilo više ne postoji." };
  } catch {
    return { error: SAVE_FAILED };
  }
  refresh();
  return {};
}

export async function toggleFeatured(slug: string, on: boolean): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    if (!(await setFeatured(slug, on))) return { error: "Ovo vozilo više ne postoji ili je prodato." };
  } catch {
    return { error: SAVE_FAILED };
  }
  refresh();
  return {};
}

export async function moveInSlider(slug: string, dir: "up" | "down"): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    if (!(await moveFeatured(slug, dir))) return { error: "Redoslijed se promijenio. Osvježite stranicu." };
  } catch {
    return { error: SAVE_FAILED };
  }
  refresh();
  return {};
}

export async function removeCar(slug: string): Promise<{ error?: string }> {
  await requireAdmin();
  try {
    if (!(await deleteCar(slug))) return { error: "Ovo vozilo više ne postoji." };
  } catch {
    return { error: "Brisanje nije uspjelo. Pokušajte ponovo." };
  }
  refresh();
  redirect("/admin?obrisano=1");
}

/** One photo, already resized on the phone: its 640 and 1280px copies */
export async function uploadPhoto(form: FormData): Promise<{ key?: string; error?: string }> {
  await requireAdmin();
  try {
    const key = await storePhoto(form);
    return key ? { key } : { error: "Ova fotografija ne može da se koristi." };
  } catch {
    return { error: "Slanje nije uspjelo." };
  }
}

/** Photos uploaded and then removed before saving: delete them so they don't pile up */
export async function discardUploads(keys: string[]): Promise<void> {
  await requireAdmin();
  if (Array.isArray(keys)) await discardPhotos(keys.filter((k) => typeof k === "string")).catch(() => {});
}
