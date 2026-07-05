// GET /product/[id]/views
// Returns the current view count for a product from Cloudflare KV.
// KV binding: VIEWS_KV

async function getViewCount(env, id) {
  if (!env || !env.VIEWS_KV) return 0;
  try {
    const val = await env.VIEWS_KV.get(`view:${id}`);
    return parseInt(val || "0", 10);
  } catch {
    return 0;
  }
}

export async function onRequest(context) {
  const { env, params } = context;
  const id = params.id;

  if (!id) {
    return new Response(JSON.stringify({ views: 0 }), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const count = await getViewCount(env, id);

  return new Response(JSON.stringify({ views: count }), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
