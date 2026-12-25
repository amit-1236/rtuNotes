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
    throw new Error(data?.message || "The server could not complete the request. Please try again.");
  }
  return data;
}

export const getSubjects = (year, q = "") => req(`/subjects?year=${year}&q=${encodeURIComponent(q)}`);
export const getSubject = (slug) => req(`/subjects/${encodeURIComponent(slug)}`);
export const login = (body) => req("/auth/login", { method: "POST", body: JSON.stringify(body) });
export const checkSession = () => req("/auth/session", { admin: true });
export const addResource = (body) => req("/resources", { admin: true, method: "POST", body: JSON.stringify(body) });
export const deleteResource = (id) => req(`/resources/${id}`, { admin: true, method: "DELETE" });
