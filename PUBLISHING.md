# Publish to npm

Package: `@d3servelabs/pi-namefi` · initial version: `0.1.0`.
This package has been prepared for publication; it has not been published.
The npm scope must be owned by the publishing account or grant it publish access.

Preparation checks: TypeScript and six tests passed, including loading through
Pi 1.8.0's extension loader. Both registered tools returned successful live
results without authentication. A full interactive model-driven Pi session has
not been tested.

1. Install dependencies with `npm ci --ignore-scripts`.
2. Run `npm run check`.
3. Run `npm pack --dry-run` and inspect the included files. The package contains
   the extension, MCP client helper, branding, README, changelog, and license.
   No credentials, tests, node_modules, or build outputs should be included.
4. Test with `pi install .` and exercise both tools in Pi. Confirm failed requests
   are reported as errors and that cancellation returns control.
5. Authenticate to npm with `npm login` using an authorized publisher account.
6. Run `npm publish --access public` and complete any npm 2FA prompt.
7. Verify installation with `pi install npm:@d3servelabs/pi-namefi@0.1.0`.
8. Verify discovery in https://pi.dev/packages. The `pi-package` keyword makes
   the package eligible; publishing does not guarantee immediate indexing.

For later releases, bump the package version and client version in `lib/client.ts`,
update CHANGELOG.md, rerun checks, and publish a new version. Published npm versions
cannot be reused. Use a release tag in GitHub after publication.

Official package guide:
https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/packages.md
