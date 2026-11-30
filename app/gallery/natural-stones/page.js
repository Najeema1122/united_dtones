import GalleryPage from "../../../components/GalleryPage";
import { listMedia } from "../../../lib/media-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tandoor & Kadappa Collection | United Stones" };
export default async function Page() {
  const uploads = await listMedia("gallery-natural-stones");
  return <GalleryPage uploads={uploads} title="Tandoor & Kadappa Collection" />;
}
