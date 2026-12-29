export const SITE_NAME = "Bade Bhaiya";
export const SITE_SUFFIX = "10.com";
export const API = import.meta.env.VITE_API_URL || "/api";
export const YEARS = [1, 2, 3, 4];
// Use the public site origin, never the API origin, for canonical URLs.
const origin = import.meta.env.VITE_SITE_URL || import.meta.env.RENDER_EXTERNAL_URL;
const site = new URL(origin || "http://localhost:4173");
if ((origin && site.protocol !== "https:") || site.username || site.password || site.pathname !== "/" || site.search || site.hash) {
  throw new Error("VITE_SITE_URL must be the public HTTPS site origin.");
}
export const SITE_URL = site.origin;
