import { requireAdmin } from "@/lib/auth";
import { getCars } from "@/lib/db";
import { BackLink } from "../../BackLink";
import { CarForm } from "../../CarForm";

export default async function NewCar() {
  await requireAdmin();
  const makes = [...new Set((await getCars()).map((c) => c.make))].sort();
  return (
    <>
      <BackLink />
      <h1 className="display chrome mt-4 mb-8 text-[32px] leading-none lg:text-[40px]">Novo vozilo</h1>
      <CarForm
        makes={makes}
        car={{
          slug: null, make: "", model: "", year: null, km: null, hp: null, engine: "", fuel: "", transmission: null, body: "",
          drive: null, color: null, price: null, sold: false, coming: false, badge: null, description: null, photos: [],
        }}
      />
    </>
  );
}
