import GalleryPage from "../../../components/GalleryPage";
import { listMedia } from "../../../lib/media-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Granite Collection | United Stones" };
export default async function Page() {
  const uploads = await listMedia("gallery-granite");
  return <GalleryPage uploads={uploads} title="Granite Collection" />;
}
