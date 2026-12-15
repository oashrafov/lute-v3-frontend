// Starts Lute for the e2e tests on fresh data: a new database in a temporary
// folder, which Lute fills with its demo languages and books.
//
//   node e2e/start-backend.mjs <port>
//
// LUTE_BACKEND_DIR: the lute-v3 checkout. Default: ../lute-v3
// LUTE_PYTHON: its Python, absolute or relative to LUTE_BACKEND_DIR.
//   Default: the checkout's .venv.

import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const port = process.argv[2] ?? "5099";
const backendDir = path.resolve(process.env.LUTE_BACKEND_DIR ?? "../lute-v3");
const defaultPython =
  process.platform === "win32"
    ? ".venv/Scripts/python.exe"
    : ".venv/bin/python";
const python = path.resolve(
  backendDir,
  process.env.LUTE_PYTHON ?? defaultPython
);

// One folder, emptied on every start, so old runs leave nothing behind.
const dataDir = path.join(tmpdir(), `lute-e2e-${port}`);
rmSync(dataDir, { recursive: true, force: true });
mkdirSync(dataDir, { recursive: true });
const configFile = path.join(dataDir, "config.yml");
// JSON strings are valid YAML, with Windows backslashes escaped.
writeFileSync(
  configFile,
  `ENV: dev\nDATAPATH: ${JSON.stringify(dataDir)}\nDBNAME: lute_e2e.db\n`
);

const lute = spawn(
  python,
  ["-m", "lute.main", "--local", "--port", port, "--config", configFile],
  { cwd: backendDir, stdio: "inherit" }
);
lute.on("error", (err) => {
  console.error(`Could not start Lute with ${python}: ${err.message}`);
  process.exit(1);
});
lute.on("exit", (code) => process.exit(code ?? 1));
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => lute.kill(signal));
}
