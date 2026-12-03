import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getCars } from "@/lib/db";
import { BackLink } from "../../BackLink";
import { CarForm } from "../../CarForm";

export default async function EditCar(props: PageProps<"/admin/vozila/[slug]">) {
  await requireAdmin();
  const [{ slug }, sp, cars] = await Promise.all([props.params, props.searchParams, getCars()]);
  const car = cars.find((c) => c.slug === slug);
  if (!car) notFound();
  const makes = [...new Set(cars.map((c) => c.make))].sort();
  return (
    <>
      <BackLink />
      <p className="eyebrow mt-4">{car.make} · {car.year}</p>
      <h1 className="display chrome mt-2 mb-8 text-[32px] leading-none lg:text-[40px]">{car.model}</h1>
      <CarForm
        key={slug}
        makes={makes}
        added={Boolean(sp.dodato)}
        car={{
          ...car,
          photos: car.pics.map((p) => ({ key: p.src.replace(/^\/(p\/)?/, ""), src: p.src, w: p.w, h: p.h, blur: p.blur || null })),
        }}
      />
    </>
  );
}
