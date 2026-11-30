const materials = [
  ["marble", "Marble"],
  ["granite", "Granite"],
  ["tiles", "Tiles"],
  ["natural-stones", "Tandoor & Kadappa"],
];

export const sections = [
  { id: "hero", label: "Home slideshow", collection: true },
  { id: "intro", label: "Welcome screen" },
  { id: "about", label: "About United Stones" },
  { id: "benefits", label: "Benefits background" },
  { id: "contact", label: "Customer care background" },
  ...materials.map(([slug, name]) => ({ id: "cover-" + slug, label: name + " category cover" })),
  { id: "gallery-portfolio", label: "Gallery · Completed work", collection: true },
  ...materials.map(([slug, name]) => ({ id: "gallery-" + slug, label: "Store collection · " + name, collection: true })),
  { id: "videos", label: "Featured Videos", collection: true },
];

export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export const videoTypes = ["video/mp4", "video/webm"];
export const maxBytes = section => (section === "videos" ? 200 : 15) * 1024 * 1024;
