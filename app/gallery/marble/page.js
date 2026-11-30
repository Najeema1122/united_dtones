import GalleryPage from "../../../components/GalleryPage";
import { listMedia } from "../../../lib/media-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Marble Collection | United Stones" };
export default async function Page() {
  const uploads = await listMedia("gallery-marble");
  return <GalleryPage uploads={uploads} title="Marble Collection" />;
}
