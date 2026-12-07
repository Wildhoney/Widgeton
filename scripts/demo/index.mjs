import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(
  new URL("../../example/package.json", import.meta.url),
);
const cli = require.resolve("expo/bin/cli");
const child = spawn(process.execPath, [cli, ...process.argv.slice(2)], {
  cwd: fileURLToPath(new URL("../../example", import.meta.url)),
  stdio: "inherit",
  env: { ...process.env, EXPO_NO_TYPESCRIPT_SETUP: "1" },
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
child.on("error", (error) => {
  console.error(error);
  process.exitCode = 1;
});
