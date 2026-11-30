import { open } from "node:fs/promises";
import { Readable } from "node:stream";
import { filePath, types } from "../../../../lib/media-store";

export async function GET(request, { params }) {
  const { section, file } = await params;
  const path = filePath(section, file);
  if (!path) return new Response(null, { status: 404 });
  let handle;
  try { handle = await open(path, "r"); } catch (error) {
    if (error.code === "ENOENT") return new Response(null, { status: 404 });
    throw error;
  }
  try {
    const { size } = await handle.stat();
    const headers = {
      "Content-Type": types[file.split(".").pop()],
      "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    };
    const range = request.headers.get("range");
    let start = 0;
    let end = size - 1;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match && (match[1] || match[2])) {
        start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
        if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
      } else start = size;
      if (start > end) {
        await handle.close();
        return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
      }
      headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
    }
    headers["Content-Length"] = String(end - start + 1);
    if (request.method === "HEAD") {
      await handle.close();
      return new Response(null, { status: range ? 206 : 200, headers });
    }
    return new Response(Readable.toWeb(handle.createReadStream({ start, end })), { status: range ? 206 : 200, headers });
  } catch (error) {
    await handle.close();
    throw error;
  }
}
export const HEAD = GET;
