// Copy Lute's OpenAPI spec to openapi/lute.json and regenerate the api types.
//
//   npm run api:sync                             # from http://localhost:5001
//   npm run api:sync -- http://host:5001         # from another running Lute
//   npm run api:sync -- ../lute-v3/openapi.json  # from a lute-v3 checkout
import { readFile, writeFile } from "node:fs/promises";

const source = process.argv[2] ?? "http://localhost:5001";
const target = "openapi/lute.json";

async function readSpec(from) {
  if (!/^https?:\/\//.test(from)) return readFile(from, "utf8");

  const url = from.endsWith(".json")
    ? from
    : `${from.replace(/\/$/, "")}/api/openapi.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`GET ${url}: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

const spec = JSON.parse(await readSpec(source));
await writeFile(target, `${JSON.stringify(spec, null, 2)}\n`);
console.log(`Wrote ${target} from ${source}`);

await import("./api-types.mjs");
