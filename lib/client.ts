import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { CallToolResultSchema } from "@modelcontextprotocol/sdk/types.js";

export const ENDPOINT = "https://api.namefi.io/mcp-instant";

export async function callNamefi(
  name: "searchAvailability" | "dnsOverHttp",
  payload: Record<string, unknown>,
  signal?: AbortSignal,
  endpoint = ENDPOINT,
) {
  const deadline = AbortSignal.any([AbortSignal.timeout(30_000), ...(signal ? [signal] : [])]);
  deadline.throwIfAborted();
  const client = new Client({ name: "namefi-pi-plugin", version: "0.1.0" });
  const transport = new StreamableHTTPClientTransport(new URL(endpoint), {
    fetch: (input, init) => fetch(input, {
      ...init,
      signal: AbortSignal.any([deadline, ...(init?.signal ? [init.signal] : [])]),
    }),
  });
  try {
    await client.connect(transport, { signal: deadline });
    const result = CallToolResultSchema.parse(await client.callTool(
      { name, arguments: { body: { payload } } },
      CallToolResultSchema,
      { signal: deadline },
    ));
    const content = result.content.filter((item) => item.type === "text")
      .map((item) => ({ type: "text" as const, text: item.text }));
    if (result.isError) {
      throw new Error(content.map((item) => item.text).join("\n") || "Namefi tool failed");
    }
    if (!content.length) throw new Error("Namefi returned no text result");
    return { content, details: { tool: name, result: result.structuredContent ?? null } };
  } finally {
    await client.close().catch(() => {});
  }
}
