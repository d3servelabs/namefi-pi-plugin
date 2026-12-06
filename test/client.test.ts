import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { test, type TestContext } from "node:test";
import { callNamefi } from "../lib/client.ts";

async function fixture(t: TestContext, result: object, sse = false) {
  const calls: any[] = [];
  const server = createServer(async (req, res) => {
    if (req.method !== "POST") { res.writeHead(405).end(); return; }
    let body = "";
    for await (const chunk of req) body += chunk;
    const message = JSON.parse(body);
    calls.push({ message, authorization: req.headers.authorization, apiKey: req.headers["x-api-key"] });
    if (!message.id && message.id !== 0) { res.writeHead(202).end(); return; }
    const response = {
      jsonrpc: "2.0", id: message.id,
      result: message.method === "initialize"
        ? { protocolVersion: message.params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "fixture", version: "1" } }
        : result,
    };
    if (sse && message.method === "tools/call") {
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      const event = `event: message\ndata: ${JSON.stringify(response)}\n\n`;
      res.write(event.slice(0, 23));
      res.end(event.slice(23));
    } else {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(response));
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => { server.closeAllConnections(); server.close(); });
  const address = server.address();
  assert(address && typeof address !== "string");
  return { endpoint: `http://127.0.0.1:${address.port}/mcp`, calls };
}

for (const sse of [false, true]) {
  test(`handles ${sse ? "SSE" : "JSON"} MCP results and wraps payload without auth`, async (t) => {
    const { endpoint, calls } = await fixture(t, { content: [{ type: "text", text: '{"available":false}' }] }, sse);
    const result = await callNamefi("searchAvailability", { domains: ["namefi.io"] }, undefined, endpoint);
    assert.equal(result.content[0].text, '{"available":false}');
    const call = calls.find((c) => c.message.method === "tools/call");
    assert.deepEqual(call.message.params, { name: "searchAvailability", arguments: { body: { payload: { domains: ["namefi.io"] } } } });
    assert(calls.every((c) => c.authorization === undefined && c.apiKey === undefined));
  });
}

test("MCP tool errors are failures, not successful results", async (t) => {
  const { endpoint } = await fixture(t, { isError: true, content: [{ type: "text", text: "Resolver unavailable" }] });
  await assert.rejects(callNamefi("dnsOverHttp", { name: "namefi.io" }, undefined, endpoint), /Resolver unavailable/);
});

test("cancellation prevents a request", async () => {
  await assert.rejects(callNamefi("dnsOverHttp", { name: "namefi.io" }, AbortSignal.abort()), { name: "AbortError" });
});

test("cancellation stops a pending connection", async (t) => {
  const server = createServer(() => {});
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => { server.closeAllConnections(); server.close(); });
  const address = server.address();
  assert(address && typeof address !== "string");
  const controller = new AbortController();
  const request = callNamefi("dnsOverHttp", { name: "namefi.io" }, controller.signal, `http://127.0.0.1:${address.port}`);
  setTimeout(() => controller.abort(), 50);
  await assert.rejects(request);
});
