import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const apiDir = path.join(rootDir, "src", "app", "api");
const apiBackupDir = path.join(rootDir, ".api-backup-tmp");
const outDir = path.join(rootDir, "out");
const nextCacheDir = path.join(rootDir, ".next");

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/beforepost";

let movedApi = false;

try {
  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(apiBackupDir)) {
      fs.rmSync(apiBackupDir, { recursive: true, force: true });
    }
    fs.renameSync(apiDir, apiBackupDir);
    movedApi = true;
  }

  if (fs.existsSync(nextCacheDir)) {
    fs.rmSync(nextCacheDir, { recursive: true, force: true });
  }
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }

  const nextBin = path.join(
    rootDir,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "next.cmd" : "next"
  );

  const result = spawnSync(nextBin, ["build"], {
    cwd: rootDir,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: {
      ...process.env,
      NEXT_PUBLIC_STATIC_EXPORT: "true",
      NEXT_PUBLIC_BASE_PATH: basePath,
    },
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  // Ensure GitHub Pages serves Next.js _next/ assets without Jekyll filtering
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");
  console.log(`\nStatic GitHub Pages build ready in ./out (basePath: ${basePath})`);
} finally {
  if (movedApi && fs.existsSync(apiBackupDir)) {
    fs.renameSync(apiBackupDir, apiDir);
  }
}
