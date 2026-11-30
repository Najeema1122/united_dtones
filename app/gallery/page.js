import GalleryPage from "../../components/GalleryPage";
import { listMedia } from "../../lib/media-store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Our Work | United Stones" };

export default async function Portfolio() {
  const uploads = await listMedia("gallery-portfolio");
  return <GalleryPage title="Our Work" uploads={uploads} portfolio />;
}
