const base = typeof window === "undefined" ? process.env.SITE_URL || "http://localhost:3000" : "";

async function request(path, options = {}) {
  const res = await fetch(`${base}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    cache: options.cache || "no-store",
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    const error = new Error(data.error || "Something went wrong.");
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body || {}) }),
  patch: (path, body) => request(path, { method: "PATCH", body: JSON.stringify(body || {}) }),
  del: (path) => request(path, { method: "DELETE" }),
};

export function money(value) {
  return `EGP ${Number(value || 0).toLocaleString("en-EG")}`;
}

export function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return path;
}
