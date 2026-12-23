// Shows a photo / voice note / document a citizen sent. Protected by the desk login (middleware.js).
import { fetchMedia } from "../../../../lib/whatsapp.js";

export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { id } = await params;
  const media = await fetchMedia(id);
  if (!media) return new Response("Media not found or expired (WhatsApp keeps media about 30 days).", { status: 404 });
  return new Response(media.body, { headers: { "Content-Type": media.type, "Cache-Control": "private, no-store" } });
}
