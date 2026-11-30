"use client";
import { useActionState } from "react";
import { signIn } from "./actions";

export default function Login() {
  const [error, submit, pending] = useActionState(signIn, "");
  return <form className="admin-panel admin-login" action={submit}>
    <h2>Staff sign in</h2>
    <label>Admin password<input type="password" name="password" autoComplete="current-password" required /></label>
    <button disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    {error && <p role="alert">{error}</p>}
  </form>;
}
