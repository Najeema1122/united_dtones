import GalleryPage from "../../../components/GalleryPage";
import { listMedia } from "../../../lib/media-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tiles Collection | United Stones" };
export default async function Page() {
  const uploads = await listMedia("gallery-tiles");
  return <GalleryPage uploads={uploads} title="Tiles Collection" />;
}
