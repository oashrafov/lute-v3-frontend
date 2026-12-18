// Copy Lute's OpenAPI spec to openapi/lute.json and regenerate the api types.
//
//   npm run api:sync                             # from http://localhost:5001
//   npm run api:sync -- http://host:5001         # from another running Lute
//   npm run api:sync -- ../lute-v3/openapi.json  # from a lute-v3 checkout
//
// A running Lute serves the spec of each api major it supports; this takes
// the major the app is built against (the snapshot's), unless Lute no longer
// serves it.
import { readFile, writeFile } from "node:fs/promises";

const source = process.argv[2] ?? "http://localhost:5001";
const target = "openapi/lute.json";

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`GET ${url}: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

function major(version) {
  return Number(version.split(".")[0]);
}

async function readSpec(from, current) {
  if (!/^https?:\/\//.test(from)) return readFile(from, "utf8");
  if (from.endsWith(".json")) return fetchText(from);

  const root = from.replace(/\/$/, "");
  const { apis } = JSON.parse(await fetchText(`${root}/api/versions`));
  const wanted = current ? major(current) : undefined;
  const served =
    apis.find((api) => api.major === wanted) ??
    apis.reduce((a, b) => (b.major > a.major ? b : a));
  return fetchText(`${root}${served.openapi}`);
}

const current = await readFile(target, "utf8")
  .then((text) => JSON.parse(text).info?.version)
  .catch(() => undefined);

const spec = JSON.parse(await readSpec(source, current));
await writeFile(target, `${JSON.stringify(spec, null, 2)}\n`);
const next = spec.info.version;
console.log(`Wrote ${target} from ${source}: api ${current} -> ${next}`);

if (current && major(next) !== major(current)) {
  console.warn(
    `\nWARNING: the api major changed (${current} -> ${next}). The app's ` +
      `base path changes with it, and breaking changes need code changes. ` +
      `Read the api changelog (docs/api.md in lute-v3) before committing.\n`
  );
} else if (current && next !== current) {
  console.log(
    `The api changed (${current} -> ${next}). Builds now need a Lute that ` +
      `serves api ${next.split(".").slice(0, 2).join(".")} or newer: update ` +
      `the README's compatibility table.`
  );
}

await import("./api-types.mjs");
