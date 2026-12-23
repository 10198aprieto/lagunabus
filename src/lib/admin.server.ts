import { useSession } from "@tanstack/react-start/server";

type AdminSession = { admin?: boolean; user?: string };

// Se construye en cada llamada: en producción las variables llegan por petición.
function sessionConfig() {
  const password = process.env["SESSION_SECRET"];
  if (!password) throw new Error("Falta SESSION_SECRET");
  return {
    password,
    name: "lagunabus-admin",
    maxAge: 60 * 60 * 12,
    // La vista previa se muestra dentro de un marco: las cookies Lax no llegan.
    cookie: { sameSite: "none" as const, secure: true, httpOnly: true, path: "/" },
  };
}

export function adminSession() {
  return useSession<AdminSession>(sessionConfig());
}

async function digest(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

/** Compara dos textos sin revelar por el tiempo de respuesta en qué carácter difieren. */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export async function checkCredentials(username: string, password: string): Promise<boolean> {
  const expectedUser = process.env["ADMIN_USERNAME"];
  const expectedPassword = process.env["ADMIN_PASSWORD"];
  if (!expectedUser || !expectedPassword) {
    console.error("[admin] Faltan ADMIN_USERNAME o ADMIN_PASSWORD");
    return false;
  }
  const [userOk, passOk] = await Promise.all([
    safeEqual(username.trim().toLowerCase(), expectedUser.toLowerCase()),
    safeEqual(password, expectedPassword),
  ]);
  return userOk && passOk;
}

/** Lanza un error si quien llama no ha iniciado sesión como administrador. */
export async function requireAdmin(): Promise<string> {
  const session = await adminSession();
  if (session.data.admin !== true || !session.data.user) throw new Error("No autorizado");
  return session.data.user;
}
