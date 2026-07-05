// GET /api/views
// Returns view counts for all products as a single JSON object.
// { "nike-air-force-1": 142, "KL-1001": 87, ... }
// Used by shop.js and leather.js to sort products by popularity.

export async function onRequest(context) {
  const { env } = context;

  if (!env || !env.VIEWS_KV) {
    return new Response(JSON.stringify({}), {
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // List all keys with the "view:" prefix
    const list = await env.VIEWS_KV.list({ prefix: "view:" });
    const counts = {};

    // Fetch all values in parallel
    await Promise.all(
      list.keys.map(async ({ name }) => {
        const id = name.replace(/^view:/, "");
        const val = await env.VIEWS_KV.get(name);
        counts[id] = parseInt(val || "0", 10);
      }),
    );

    return new Response(JSON.stringify(counts), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60", // cache for 60s — counts don't need to be real-time in listing
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return new Response(JSON.stringify({}), {
      headers: { "Content-Type": "application/json" },
    });
  }
}
