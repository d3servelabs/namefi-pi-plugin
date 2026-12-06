import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { callNamefi } from "../lib/client.ts";

export default function namefi(pi: ExtensionAPI) {
  pi.registerTool({
    name: "namefi_search_availability",
    label: "Namefi domain availability",
    description: "Check whether 1–20 domain names are available to register. Read-only; no sign-in, prices, or purchases. Availability may change before registration.",
    parameters: Type.Object({
      domains: Type.Array(Type.String({
        maxLength: 255,
        pattern: "^[a-z0-9_]([a-z0-9-]{0,61}[a-z0-9_])?(\\.[a-z0-9_]([a-z0-9-]{0,61}[a-z0-9_])?)*$",
      }), { minItems: 1, maxItems: 20, description: "Lowercase domain names, e.g. example.com; use punycode for internationalized names." }),
    }),
    execute: (_id, params, signal) => callNamefi("searchAvailability", params, signal),
  });

  pi.registerTool({
    name: "namefi_dns_lookup",
    label: "Namefi DNS lookup",
    description: "Read public DNS records for a hostname. For email setup, query MX and TXT on the domain and TXT on _dmarc.<domain>. DNS records alone do not prove email deliverability. Read-only; no sign-in or DNS changes.",
    parameters: Type.Object({
      name: Type.String({ minLength: 1, maxLength: 253, pattern: "^[A-Za-z0-9_]([A-Za-z0-9_-]{0,61}[A-Za-z0-9_])?(\\.[A-Za-z0-9_]([A-Za-z0-9_-]{0,61}[A-Za-z0-9_])?)*\\.?$", description: "Hostname, e.g. namefi.io or _dmarc.namefi.io." }),
      type: Type.Optional(Type.Union(["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "CAA", "SRV", "DS", "DNSKEY"].map((value) => Type.Literal(value)), { default: "A" })),
      resolver: Type.Optional(Type.Union(["google", "cloudflare", "quad9", "opendns"].map((value) => Type.Literal(value)), { default: "google" })),
    }),
    execute: (_id, params, signal) => callNamefi("dnsOverHttp", params, signal),
  });
}
