export function validateConfig(env) {
  for (const key of ["MONGO_URI", "CLIENT_URL", "ADMIN_EMAIL", "ADMIN_PASSWORD", "JWT_SECRET"]) {
    if (!env[key]?.trim()) throw new Error(`Missing ${key}`);
  }

  let client;
  try {
    client = new URL(env.CLIENT_URL);
  } catch {
    throw new Error("Invalid CLIENT_URL");
  }
  if (!["http:", "https:"].includes(client.protocol) || client.username || client.password ||
      client.pathname !== "/" || client.search || client.hash || client.hostname.includes("*")) {
    throw new Error("CLIENT_URL must be one HTTP(S) origin");
  }
  if (env.JWT_SECRET === env.ADMIN_PASSWORD ||
      (env.NODE_ENV === "production" && env.JWT_SECRET.trim().length < 32)) {
    throw new Error("JWT_SECRET must be independent and at least 32 characters");
  }
  if (env.JWT_SECRET.trim().length < 32) {
    console.warn("Use a random JWT_SECRET of at least 32 characters before deployment.");
  }
  if (env.NODE_ENV === "production" && env.ADMIN_PASSWORD.trim().length < 12) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters in production");
  }
  const hops = env.TRUST_PROXY_HOPS ?? "0";
  if (!/^[0-9]$/.test(hops)) throw new Error("Invalid TRUST_PROXY_HOPS");
  return { origin: client.origin, hops: Number(hops) };
}
