import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getCars } from "@/lib/db";
import { logout } from "./actions";
import { AdminCarList, type AdminRow } from "./AdminCarList";

export default async function AdminHome(props: PageProps<"/admin">) {
  await requireAdmin();
  const [cars, sp] = await Promise.all([getCars(), props.searchParams]);
  const rows: AdminRow[] = cars.map((c) => ({
    slug: c.slug,
    make: c.make,
    name: `${c.make} ${c.model}`,
    year: c.year,
    price: c.price,
    sold: c.sold,
    coming: c.coming,
    featuredAt: c.featuredAt,
    cover: c.pics[0]?.src ?? null,
    photos: c.pics.length,
  }));

  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="display mt-2 text-[28px] leading-none lg:text-[34px]">Vozila</h1>
        </div>
        <Link href="/admin/vozila/novo" className="btn btn-primary h-11 px-4">
          <span className="text-lg leading-none">+</span> Dodaj vozilo
        </Link>
      </div>
      {sp.obrisano && (
        <p role="status" className="mt-5 rounded-ui border border-line bg-coal px-4 py-3 text-sm">
          Vozilo je obrisano.
        </p>
      )}
      <AdminCarList cars={rows} />
      <form action={logout} className="mt-10 border-t border-line pt-6">
        <button type="submit" className="text-[11px] font-semibold tracking-[0.14em] text-mute uppercase hover:text-fg">
          Odjava
        </button>
      </form>
    </>
  );
}
