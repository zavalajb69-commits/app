import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Entrar" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/admin";
  if (await getUser()) redirect(dest);
  return (
    <div className="mx-auto max-w-md">
      <h1 className="mb-6 text-2xl font-bold">Acceso para la florería</h1>
      <div className="card">
        <LoginForm next={dest} />
      </div>
    </div>
  );
}
