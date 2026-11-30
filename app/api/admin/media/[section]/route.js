import { unlink } from "node:fs/promises";
import { isAdmin } from "../../../../../lib/admin-auth";
import { knownSection, filePath, saveMedia, UploadError } from "../../../../../lib/media-store";

async function authorize(request, section) {
  if (!await isAdmin()) return Response.json({ error: "Sign in again to manage media." }, { status: 401 });
  // A custom header requires a successful CORS preflight for cross-origin requests.
  if (request.headers.get("x-media-admin") !== "1") return new Response(null, { status: 403 });
  if (!knownSection(section)) return new Response(null, { status: 404 });
}

export async function POST(request, { params }) {
  const { section } = await params;
  const denied = await authorize(request, section);
  if (denied) return denied;
  const title = new URL(request.url).searchParams.get("title")?.trim();
  try {
    return Response.json(await saveMedia(section, title, request), { status: 201 });
  } catch (error) {
    if (error instanceof UploadError) return Response.json({ error: error.message }, { status: error.status });
    throw error;
  }
}

export async function DELETE(request, { params }) {
  const { section } = await params;
  const denied = await authorize(request, section);
  if (denied) return denied;
  const file = filePath(section, new URL(request.url).searchParams.get("file"));
  if (!file) return new Response(null, { status: 400 });
  try { await unlink(file); } catch (error) { if (error.code !== "ENOENT") throw error; }
  return new Response(null, { status: 204 });
}
