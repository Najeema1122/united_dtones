import Link from "next/link";
import { isAdmin } from "../../lib/admin-auth";
import { sections } from "../../lib/media-sections";
import { readSections } from "../../lib/media-store";
import { signOut } from "./actions";
import Login from "./Login";
import MediaManager from "./MediaManager";
import "./admin.css";

export const metadata = { title: "Media admin | United Stones", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const signedIn = await isAdmin();
  return <main className="media-admin">
    <header><Link href="/">United Stones</Link>{signedIn && <form action={signOut}><button className="admin-text-button">Sign out</button></form>}</header>
    <h1>Media admin</h1>
    {signedIn ? <MediaManager initial={await readSections(sections.map(section => section.id))} />
      : process.env.ADMIN_PASSWORD ? <Login />
      : <p>Set ADMIN_PASSWORD in the server environment and restart the site to enable staff sign in.</p>}
  </main>;
}
