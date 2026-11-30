import Home from "./Home";
import { sections } from "../lib/media-sections";
import { readSections } from "../lib/media-store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const ids = sections.map(section => section.id).filter(id => !id.startsWith("gallery-"));
  return <Home media={await readSections(ids)} />;
}
