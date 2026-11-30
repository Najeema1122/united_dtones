"use client";
import { useState } from "react";
import { sections, imageTypes, videoTypes, maxBytes } from "../../lib/media-sections";

function SectionEditor({ section, items, update, busy, setBusy }) {
  const [notice, setNotice] = useState("");
  const video = section.id === "videos";
  const types = video ? videoTypes : imageTypes;
  const endpoint = "/api/admin/media/" + section.id;

  async function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = form.elements.file.files[0];
    if (!file) return;
    if (file.size > maxBytes(section.id)) { setNotice("Choose a smaller file."); return; }
    const title = form.elements.title.value.trim() || file.name.replace(/\.[^.]+$/, "");
    setBusy(true);
    setNotice("Uploading…");
    try {
      const response = await fetch(endpoint + "?title=" + encodeURIComponent(title), {
        method: "POST", headers: { "Content-Type": file.type, "X-Media-Admin": "1" }, body: file,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Upload failed. Try again.");
      update(current => [data, ...current]);
      form.reset();
      setNotice("Published to " + section.label + ".");
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  async function remove(item) {
    if (!window.confirm("Remove “" + item.title + "” from " + section.label + "?")) return;
    setBusy(true);
    try {
      const response = await fetch(endpoint + "?file=" + encodeURIComponent(item.file), {
        method: "DELETE", headers: { "X-Media-Admin": "1" },
      });
      if (!response.ok) throw new Error(response.status === 401 ? "Sign in again to remove media." : "Could not remove the upload.");
      update(current => current.filter(other => other.file !== item.file));
      setNotice("Upload removed.");
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  return <>
    <form className="admin-panel" onSubmit={upload}>
      <h2>{section.label}</h2>
      <p>{video ? "Videos appear alongside the existing featured video." : section.id.startsWith("gallery-")
        ? "Photos published here appear in " + section.label + ", newest first."
        : section.collection
        ? "Your uploads appear newest first, ahead of the original images."
        : "The newest upload is the public image for this section."}</p>
      <label>{video ? "Video file" : "Image file"}<input name="file" type="file" accept={types.join(",")} required disabled={busy} /></label>
      <small>{video ? "MP4 or WebM · up to 200 MB" : "JPEG, PNG or WebP · up to 15 MB"}</small>
      <label>{video ? "Video title" : "Image description"}<input type="text" name="title" maxLength={96} placeholder="Defaults to the file name" disabled={busy} /></label>
      <button disabled={busy}>Publish {video ? "video" : "image"}</button>
      <p role="status" aria-live="polite">{notice}</p>
    </form>
    <section className="admin-library" aria-label="Uploaded media">
      <h2>Uploads <small>({items.length})</small></h2>
      {!items.length && <p>No uploads in this section yet.</p>}
      <div className="admin-grid">{items.map((item, index) => <article key={item.file}>
        {video ? <video src={item.src} controls preload="metadata" aria-label={item.title} /> : <img src={item.src} alt={item.title} loading="lazy" />}
        <strong>{item.title}</strong>
        {!section.collection && index === 0 && <small>Current image</small>}
        <button type="button" className="admin-text-button" onClick={() => remove(item)} disabled={busy}>Remove</button>
      </article>)}</div>
    </section>
  </>;
}

export default function MediaManager({ initial }) {
  const [id, select] = useState("hero");
  const [media, setMedia] = useState(initial);
  const [busy, setBusy] = useState(false);
  const section = sections.find(item => item.id === id);
  return <>
    <label className="admin-destination">Website section<select value={id} onChange={event => select(event.target.value)} disabled={busy}>
      {sections.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select></label>
    <SectionEditor key={id} section={section} items={media[id]} busy={busy} setBusy={setBusy}
      update={apply => setMedia(current => ({ ...current, [id]: apply(current[id]) }))} />
  </>;
}
