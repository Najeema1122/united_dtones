import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "united_stones_admin";
const lifetime = 8 * 60 * 60;
const secret = () => process.env.ADMIN_PASSWORD;
const digest = value => createHash("sha256").update(value).digest();
const equal = (a, b) => timingSafeEqual(digest(a), digest(b));
const sign = expiry => createHmac("sha256", secret()).update("admin-session:" + expiry).digest("hex");

export async function login(password) {
  if (!secret() || !equal(password, secret())) return false;
  const expiry = String(Math.floor(Date.now() / 1000) + lifetime);
  (await cookies()).set(cookieName, expiry + "." + sign(expiry), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: lifetime,
  });
  return true;
}

export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value || "";
  const [expiry, signature] = token.split(".");
  return Boolean(secret() && /^\d{10}$/.test(expiry) && Number(expiry) > Date.now() / 1000 && signature && equal(signature, sign(expiry)));
}

export async function logout() {
  (await cookies()).delete(cookieName);
}
