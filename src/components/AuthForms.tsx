"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/app/actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="identifier">
          Correo o teléfono
        </label>
        <input id="identifier" name="identifier" className="input" autoComplete="username" required />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Contraseña
        </label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
      </div>
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-center text-sm muted">
        ¿No tienes cuenta?{" "}
        <Link className="font-semibold text-brand-700 underline dark:text-brand-400" href={`/registro?next=${encodeURIComponent(next)}`}>
          Crear cuenta del personal
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label className="label" htmlFor="name">
          Nombre completo
        </label>
        <input id="name" name="name" className="input" autoComplete="name" required />
      </div>
      <div>
        <label className="label" htmlFor="email">
          Correo electrónico
        </label>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="phone">
          Teléfono (opcional, 10 dígitos)
        </label>
        <input id="phone" name="phone" type="tel" inputMode="tel" className="input" autoComplete="tel" />
        <p className="mt-1 text-xs muted">Te sirve para entrar sin escribir tu correo.</p>
      </div>
      <div>
        <label className="label" htmlFor="password">
          Contraseña (mínimo 8 caracteres)
        </label>
        <input id="password" name="password" type="password" minLength={8} className="input" autoComplete="new-password" required />
      </div>
      {state?.error && <p className="error">{state.error}</p>}
      <button className="btn w-full" disabled={pending}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </button>
      <p className="text-center text-sm muted">
        ¿Ya tienes cuenta?{" "}
        <Link className="font-semibold text-brand-700 underline dark:text-brand-400" href={`/entrar?next=${encodeURIComponent(next)}`}>
          Entra aquí
        </Link>
      </p>
    </form>
  );
}
