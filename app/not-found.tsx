import Link from "next/link";
import { ArrowIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[80svh] max-w-[1440px] flex-col justify-center gap-6 px-gutter">
      <p className="eyebrow">404 · Nije pronađeno</p>
      <h1 className="display text-[clamp(40px,7vw,96px)]">
        Ova stranica
        <br />
        ne postoji
      </h1>
      <p className="text-mute">Možda je vozilo prodato ili je link pogrešan.</p>
      <Link href="/#ponuda" className="btn btn-primary self-start">
        Pogledaj ponudu <ArrowIcon />
      </Link>
    </main>
  );
}
