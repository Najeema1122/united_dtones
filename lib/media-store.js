import path from "node:path";
import { createWriteStream } from "node:fs";
import { mkdir, readdir, rename, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { sections, maxBytes } from "./media-sections";

const root = path.resolve(process.env.MEDIA_DIRECTORY || ".united-stones-media");
export const types = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };
const filePattern = /^(\d{13})-([a-f0-9-]{36})_([a-zA-Z0-9_-]{1,128})\.(jpg|png|webp|mp4|webm)$/;
export const knownSection = id => sections.some(section => section.id === id);

export function filePath(section, file) {
  return knownSection(section) && filePattern.test(file) ? path.join(root, section, file) : null;
}

function entry(section, file) {
  const [, , , title] = file.match(filePattern);
  return { file, src: "/media/" + section + "/" + file, title: Buffer.from(title, "base64url").toString("utf8") };
}

export async function listMedia(section) {
  if (!knownSection(section)) throw new Error("Unknown section");
  try {
    const files = await readdir(path.join(root, section));
    return files.filter(file => filePattern.test(file)).sort().reverse().map(file => entry(section, file));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

export async function readSections(ids) {
  return Object.fromEntries(await Promise.all(ids.map(async id => [id, await listMedia(id)])));
}

function matchesType(bytes, ext) {
  const tag = (start, end) => bytes.toString("ascii", start, end);
  switch (ext) {
    case "jpg": return bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
    case "png": return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "webp": return tag(0, 4) === "RIFF" && tag(8, 12) === "WEBP";
    case "mp4": return tag(4, 8) === "ftyp";
    case "webm": return bytes.subarray(0, 4).equals(Buffer.from([26, 69, 223, 163]));
    default: return false;
  }
}

export class UploadError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

export async function saveMedia(section, title, request) {
  const ext = Object.keys(types).find(key => types[key] === request.headers.get("content-type"));
  if (!ext || (section === "videos") !== types[ext].startsWith("video/")) {
    throw new UploadError("Choose a supported file for this section.", 415);
  }
  if (!title || Buffer.byteLength(title) > 96) throw new UploadError("Enter a shorter media title (up to 96 UTF-8 bytes).");
  const limit = maxBytes(section);
  if (Number(request.headers.get("content-length")) > limit) throw new UploadError("File exceeds the section size limit.", 413);
  if (!request.body) throw new UploadError("Choose a file to upload.");

  const dir = path.join(root, section);
  await mkdir(dir, { recursive: true });
  const id = randomUUID();
  const temp = path.join(dir, id + ".part");
  let size = 0;
  let prefix = Buffer.alloc(0);
  const validate = new Transform({
    transform(chunk, encoding, done) {
      size += chunk.length;
      if (size > limit) return done(new UploadError("File exceeds the section size limit.", 413));
      if (prefix.length < 12) prefix = Buffer.concat([prefix, chunk.subarray(0, 12 - prefix.length)]);
      done(null, chunk);
    },
    flush(done) {
      done(matchesType(prefix, ext) ? null : new UploadError("The file contents do not match the selected format.", 415));
    },
  });
  try {
    await pipeline(Readable.fromWeb(request.body), validate, createWriteStream(temp, { flags: "wx" }));
    const file = Date.now() + "-" + id + "_" + Buffer.from(title).toString("base64url") + "." + ext;
    await rename(temp, path.join(dir, file));
    return entry(section, file);
  } finally {
    await unlink(temp).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
}
