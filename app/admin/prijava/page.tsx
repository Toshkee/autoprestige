import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="mx-auto max-w-sm pt-6 lg:pt-16">
      <p className="eyebrow">Admin</p>
      <h1 className="display chrome mt-3 text-[40px] leading-none">Prijava</h1>
      <LoginForm />
    </div>
  );
}
