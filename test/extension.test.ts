import assert from "node:assert/strict";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

test("Pi's installed loader discovers both tools without errors", async () => {
  const loader = await import(new URL("../node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/loader.js", import.meta.url).href);
  const result = await loader.loadExtensions([fileURLToPath(new URL("../extensions/namefi.ts", import.meta.url))], process.cwd());
  assert.deepEqual(result.errors, []);
  assert.equal(result.extensions.length, 1);
  assert.deepEqual([...result.extensions[0].tools.keys()], ["namefi_search_availability", "namefi_dns_lookup"]);
});
