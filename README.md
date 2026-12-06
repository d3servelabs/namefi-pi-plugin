# Namefi Instant for Pi

Brainstorm startup, business, and brand names with Pi and check which domains are
available. Inspect public DNS records without an account, API key, or sign-in.

## Install

Once published to npm:

```sh
pi install npm:@d3servelabs/pi-namefi
```

Until then, install from GitHub:

```sh
pi install git:github.com/d3servelabs/namefi-pi-plugin
```

Start Pi or run `/reload` after installation. Requires Node.js 22.19+ and Pi;
this package is developed against Pi 1.8.0. It registers two tools:

| Tool | Purpose |
| --- | --- |
| `namefi_search_availability` | Check 1–20 lowercase domain names per call, without prices. |
| `namefi_dns_lookup` | Read A, AAAA, CNAME, MX, TXT, NS, SOA, CAA, SRV, DS, or DNSKEY records. |

Both tools are read-only. They cannot purchase, register, transfer, or change
domains or DNS. Availability may change before registration. DNS records alone
do not prove that a website works or email will be delivered.

## Try asking

- “Suggest 10 names for my coffee startup and check which .com domains are available.”
- “Is namefi.io taken? Find five alternatives.”
- “Does namefi.io have an A record? Show its address and TTL.”
- “Check MX and SPF for namefi.io, and DMARC at _dmarc.namefi.io.”
- “Find domain names for a hiking podcast and check availability.”

## Connection and privacy

The extension connects to `https://api.namefi.io/mcp-instant` using the official
MCP TypeScript SDK over Streamable HTTP. Each invocation opens and closes its
connection, supports cancellation, and has a 30-second deadline. No MCP adapter,
background service, credentials, skills, or shell commands are required.

Domain names and hostnames supplied to the tools are sent to Namefi. DNS queries
use public resolvers. Tool results are displayed as text; MCP Apps UI is not
rendered. Pi's normal model-provider data handling also applies.

- [Support](https://namefi.io/agent-plugin-support)
- [Terms of Service](https://namefi.io/tos)
- [Privacy Policy](https://namefi.io/privacy)
- [Register your domain](https://namefi.io)

Published by Namefi by D3Serve Labs Inc. Package code is MIT licensed; the hosted
service is subject to Namefi's terms. The Namefi icon belongs to Namefi.

## Development

```sh
npm ci --ignore-scripts
npm run check
pi install .
```

Tests use a local MCP fixture and do not send domain queries externally.
The SDK is a runtime dependency. Pi and TypeBox are host-provided peer dependencies,
with development copies used for typechecking and tests; they are not bundled.

See [PUBLISHING.md](PUBLISHING.md) for the npm release checklist.
