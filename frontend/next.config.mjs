import fs from "node:fs";
import path from "node:path";

/**
 * Carga variables NEXT_PUBLIC_* desde el archivo `.env` en la raíz del repositorio
 * para mantener un único `.env` compartido entre backend y frontend.
 */
function loadRootPublicEnv() {
  const rootEnvPath = path.resolve(process.cwd(), "..", ".env");
  const env = {};
  if (!fs.existsSync(rootEnvPath)) return env;

  const content = fs.readFileSync(rootEnvPath, "utf-8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key.startsWith("NEXT_PUBLIC_") && !(key in process.env)) {
      env[key] = val;
    }
  }
  return env;
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  env: loadRootPublicEnv(),
};

export default nextConfig;
