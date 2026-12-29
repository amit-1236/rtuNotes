import { API } from "./config";

async function req(path, { admin = false, ...opts } = {}) {
  const token = admin && localStorage.getItem("token");
  const res = await fetch(API + path, {
    ...opts,
    headers: {
      ...(opts.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => null);
  if (admin && [401, 403].includes(res.status) && token === localStorage.getItem("token")) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("admin-session-ended"));
  }
  if (!res.ok || data === null) {
    const error = new Error(data?.message || "The server could not complete the request. Please try again.");
    error.status = res.status;
    throw error;
  }
  return data;
}

export const getSubjects = (year, q = "", options) =>
  req(year ? `/subjects?year=${year}&q=${encodeURIComponent(q)}` : "/subjects", options);
export const getSubject = (slug, options) => req(`/subjects/${encodeURIComponent(slug)}`, options);
export const login = (body) => req("/auth/login", { method: "POST", body: JSON.stringify(body) });
export const checkSession = () => req("/auth/session", { admin: true });
export const addResource = (body) => req("/resources", { admin: true, method: "POST", body: JSON.stringify(body) });
export const updateResource = (id, body) => req(`/resources/${id}`, {
  admin: true, method: "PUT", body: JSON.stringify(body),
});
export const deleteResource = (id) => req(`/resources/${id}`, { admin: true, method: "DELETE" });

export function getSupport(type, before) {
  const query = new URLSearchParams();
  if (type) query.set("type", type);
  if (before) query.set("before", before);
  return req(`/support?${query}`, { admin: true });
}

// Custom endpoints can also accept screenshots and return 204. Never send a session here.
export async function submitSupport(endpoint, options, signal) {
  const response = await fetch(endpoint || API + "/support", { method: "POST", ...options, signal });
  if (response.status === 429) throw new Error("Too many submissions. Please wait before trying again.");
  if (response.status === 400) throw new Error("Check the form fields and any links, then try again.");
  if (!response.ok) throw new Error("The server could not accept this form. Please try again later.");
  if (response.status === 204) return;
  const result = await response.json().catch(() => null);
  if (!result || typeof result !== "object" || Array.isArray(result) ||
      result.success === false || result.ok === false || result.error) {
    throw new Error("We couldn't confirm your submission. Your draft is still here.");
  }
}
