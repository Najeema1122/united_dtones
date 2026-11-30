"use server";
import { redirect } from "next/navigation";
import { login, logout } from "../../lib/admin-auth";

export async function signIn(previous, form) {
  const password = form.get("password");
  if (typeof password !== "string" || !await login(password)) return "That password did not match. Try again.";
  redirect("/admin");
}

export async function signOut() {
  await logout();
  redirect("/admin");
}
