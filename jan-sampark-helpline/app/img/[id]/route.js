// Photos uploaded in the admin panel.
import { getStore } from "../../../lib/store.js";

export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^[a-f0-9]{16}$/.test(id)) return new Response("Not found", { status: 404 });
  const im = await getStore().getImage(id);
  if (!im) return new Response("Not found", { status: 404 });
  return new Response(im.data, { headers: { "Content-Type": im.mime, "Cache-Control": "public, max-age=86400" } });
}
