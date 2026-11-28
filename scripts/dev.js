import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const children = [
  spawn(node, ["--watch", "src/server.js"], {
    cwd: path.join(root, "backend"),
    stdio: "inherit",
    windowsHide: true,
  }),
  spawn(node, [path.join(root, "node_modules", "vite", "bin", "vite.js")], {
    cwd: root,
    stdio: "inherit",
    windowsHide: true,
  }),
];

let stopping = false;
function stop(signal = "SIGTERM", exitCode = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = exitCode;
  for (const child of children) {
    if (child.exitCode === null && child.signalCode === null) child.kill(signal);
  }
}

for (const child of children) {
  child.on("error", (error) => {
    console.error("Could not start a development server:", error.message);
    stop("SIGTERM", 1);
  });
  child.on("exit", (code, signal) => {
    if (!stopping) {
      console.error(`A development server exited${signal ? ` (${signal})` : ` with code ${code}`}. Stopping the other server.`);
      stop("SIGTERM", code || 1);
    }
  });
}

process.on("SIGINT", () => stop("SIGINT", 130));
process.on("SIGTERM", () => stop("SIGTERM", 143));
