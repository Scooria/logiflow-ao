"use client";
import { useActionState } from "react";
import { login } from "@/lib/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="adm-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="adm-input" defaultValue={state?.email} key={state?.email} />
      </div>
      <div>
        <label htmlFor="password" className="adm-label">Palavra-passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="adm-input" />
      </div>
      {state?.error && <p role="alert" className="border-l-2 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>}
      <button type="submit" disabled={pending} className="adm-btn w-full !py-3">{pending ? "A entrar…" : "Entrar"}</button>
    </form>
  );
}
