import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const files = readdirSync(new URL("./", import.meta.url))
  .filter((name) => /\.test\.tsx?$/.test(name)).sort().map((name) => `tests/${name}`);
const child = spawnSync(process.execPath, ["--import", "tsx", "--test", ...files], {
  cwd: root, stdio: "inherit",
});
if (child.error) throw child.error;
process.exitCode = child.status ?? 1;
