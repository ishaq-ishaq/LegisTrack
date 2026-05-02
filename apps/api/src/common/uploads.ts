import { existsSync, mkdirSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

export function uploadDir() {
  const configured = process.env.UPLOAD_DIR || "./uploads";
  const baseDir = process.cwd().endsWith("/apps/api") ? resolve(process.cwd(), "../..") : process.cwd();
  const dir = isAbsolute(configured) ? configured : resolve(baseDir, configured);

  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  return dir;
}
