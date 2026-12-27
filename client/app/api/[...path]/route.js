const API = process.env.API_URL || "http://localhost:4000";

export const dynamic = "force-dynamic";

async function forward(request, context) {
  const { path } = await context.params;
  const target = `${API}/api/${(path || []).join("/")}${new URL(request.url).search}`;

  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const type = request.headers.get("content-type");
  if (type) headers.set("content-type", type);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const response = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  });

  const out = new Headers();
  const contentType = response.headers.get("content-type");
  if (contentType) out.set("content-type", contentType);
  out.set("cache-control", "no-store");
  for (const value of response.headers.getSetCookie?.() ?? []) out.append("set-cookie", value);

  return new Response(await response.arrayBuffer(), { status: response.status, headers: out });
}

export { forward as GET, forward as POST, forward as PATCH, forward as PUT, forward as DELETE };
