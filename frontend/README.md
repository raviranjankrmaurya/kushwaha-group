# frontend

npm workspace with two Next.js apps and five shared packages.

```bash
npm install                      # from the repository root
npm run dev --workspace=website  # http://localhost:3000
npm run dev --workspace=admin    # http://localhost:3001
npm run typecheck                # all packages
npm run build --workspaces       # both apps
```

Both apps proxy `/api/v1/*` to `INTERNAL_API_URL` (default `http://localhost:8080`), so the
browser only ever talks to its own origin.

| Package | What it is |
|---|---|
| `@kushwaha/ui` | design system: Button, Card, Input, Select, Table, Badge, Dialog, EmptyState, Alert, Skeleton |
| `@kushwaha/types` | DTOs mirroring the Java records — change both sides together |
| `@kushwaha/api-client` | typed fetch client with `ApiError` and automatic refresh on 401 |
| `@kushwaha/i18n` | English, Hindi and Bhojpuri dictionaries, locale helpers |
| `@kushwaha/config` | shared `tsconfig` bases |

On a 2 GB machine, set `NODE_OPTIONS=--max-old-space-size=900` and
`NEXT_TELEMETRY_DISABLED=1` before building (see `docs/KNOWN_ISSUES.md`).
