import { spawn } from "node:child_process";
import path from "node:path";

const rootDir = import.meta.dirname;

const backendScript = path.join(
  rootDir,
  "backend",
  "node_modules",
  "tsx",
  "dist",
  "cli.mjs"
);
const frontendScript = path.join(
  rootDir,
  "frontend",
  "node_modules",
  "vite",
  "bin",
  "vite.js"
);

function startNodeProcess(name, scriptPath, args, cwd) {
  const child = spawn(process.execPath, [scriptPath, ...args], {
    cwd,
    stdio: ["ignore", "inherit", "inherit"],
  });

  child.on("exit", (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

const backend = startNodeProcess(
  "backend",
  backendScript,
  ["watch", "src/server.ts"],
  path.join(rootDir, "backend")
);

const frontend = startNodeProcess(
  "frontend",
  frontendScript,
  [],
  path.join(rootDir, "frontend")
);

function shutdown() {
  backend.kill("SIGINT");
  frontend.kill("SIGINT");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
