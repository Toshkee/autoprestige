"use client";

import { useActionState, useState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-8 grid gap-3">
      <label className="grid gap-2">
        <span className="text-[10px] font-semibold tracking-[0.18em] text-mute uppercase">Lozinka</span>
        <span className="relative flex">
          <input
            name="password"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            required
            aria-invalid={Boolean(state.error)}
            className="h-13 w-full rounded-none border border-line-2 bg-coal pr-20 pl-4 text-base outline-none transition-colors focus:border-fg aria-invalid:border-sold"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-0 right-0 px-4 text-[11px] font-semibold tracking-[0.14em] text-mute uppercase hover:text-fg"
          >
            {show ? "Sakrij" : "Prikaži"}
          </button>
        </span>
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-[#ff6b66]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary mt-2 disabled:opacity-60">
        {pending ? "Provjera…" : "Uđi"}
      </button>
    </form>
  );
}
