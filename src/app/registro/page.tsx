import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Crear cuenta" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/admin";
  if (await getUser()) redirect(dest);
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Cuenta del personal</h1>
      <div className="card">
        <RegisterForm next={dest} />
      </div>
    </div>
  );
}
