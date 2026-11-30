"use client";
import { useState } from "react";
import { X, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GalleryPage({ title, uploads, portfolio = false }) {
  const [selected, setSelected] = useState(null);
  const cover = uploads[0]?.src;
  return <main className="gallery-page">
    <section className="gallery-hero" style={cover ? { backgroundImage: "url(" + cover + ")" } : undefined}>
      <Link className="gallery-back" href={portfolio ? "/" : "/#categories"}>
        <ArrowLeft size={15} /> {portfolio ? "Back to home" : "Back to categories"}
      </Link>
      <h1>{title}</h1>
    </section>
    <section className="gallery-grid" aria-label={title + " images"}>
      {uploads.length === 0 && <p className="gallery-empty">
        {portfolio ? "No completed project photos have been published yet." : "No photos have been published for this collection yet."}
      </p>}
      {uploads.map(image => <button className="gallery-item" key={image.src} onClick={() => setSelected(image)} aria-label={"View " + image.title}>
        <img src={image.src} alt={image.title} loading="lazy" />
      </button>)}
    </section>
    <footer className="gallery-footer"><Link href="/">United Stones</Link> · MARBLES | GRANITES | TILES</footer>
    {selected && <div className="lightbox" role="dialog" aria-label={selected.title} aria-modal="true" onClick={() => setSelected(null)}>
      <button aria-label="Close image" onClick={() => setSelected(null)}><X size={30} /></button>
      <img src={selected.src} alt={selected.title} />
    </div>}
  </main>;
}
