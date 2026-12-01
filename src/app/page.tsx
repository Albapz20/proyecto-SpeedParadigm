import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logout } from "./auth/actions";

export const instant = false;

export default async function Home() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/auth");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 py-10">
      <header className="flex items-center justify-between border-b pb-5">
        <h1 className="text-2xl font-semibold">SpeedParadigm</h1>
        <form action={logout}><button type="submit" className="rounded border px-4 py-2">Cerrar sesión</button></form>
      </header>
      <section className="py-12">
        <h2 className="text-3xl font-semibold">Inicio</h2>
        <p className="mt-3 text-zinc-600">Sesión iniciada como {user.email}.</p>
      </section>
    </main>
  );
}
