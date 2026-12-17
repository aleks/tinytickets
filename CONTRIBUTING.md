# Contributing

## Development

Use Node 22.13+ (or a supported newer version) and npm for frontend work. The
diagram/parser dependencies declare Node 22 engines. See [frontend architecture and
development](web/README.md) for module ownership, tooling and invalidation behavior.

```sh
make build  # npm ci, typecheck, Vite build, then a single static Go binary
make test   # Go tests with race detector and go vet
make fmt-go       # format first-party Go source/tests with gofmt
make fmt-check-go # fail on unformatted Go source without modifying files
make lint-go      # gofmt check, go vet, and pinned Staticcheck
make check  # app/site checks + assets/binary + Go lint/tests + browser tests
npm --prefix web exec -- playwright install chromium
npm --prefix web run check  # lint, format, TypeScript, unit/component tests
npm --prefix web test       # Vitest unit/component suite
npm --prefix web run test:e2e # isolated browser smoke test against the built binary
```

For hot reload, run `go run .` in one terminal and `make dev` in another. Open `http://127.0.0.1:5173`; Vite proxies `/api` and `/mcp` to port 8080. Rebuild `web/dist` with `make web` before building or committing frontend changes. Do not rebuild the frontend concurrently with a Go build/test: embedding reads those files during compilation.

### Release builds and version identity

`./tinytickets --version` prints the version and available VCS revision, including
whether the source tree has local modifications. It does not open a database.
The MCP server reports the same version. Untagged source builds report `dev`;
versioned `go install` builds use Go's module version metadata.

Set the release identity when building from a checkout. The version below is an
example, not a statement that this tag is published:

```sh
make build VERSION=v0.1.0 REVISION="$(git rev-parse HEAD)"
```

For a Go-only build using the committed frontend:

```sh
CGO_ENABLED=0 go build -trimpath \
  -ldflags "-X github.com/aleks/tinytickets/internal/buildinfo.Version=v0.1.0 -X github.com/aleks/tinytickets/internal/buildinfo.Revision=$(git rev-parse HEAD)" \
  -o tinytickets .
```

The module path is `github.com/aleks/tinytickets`. To install a published version,
replace `VERSION` with an existing repository tag:

```sh
go install github.com/aleks/tinytickets@VERSION
```

The installed binary includes the frontend from that tag. Publishing a tag or
binary is a separate release action; build and test commands do not publish it.

### Go checks and test coverage

Go development uses **Go 1.26+**, as declared in `go.mod`. Run `make lint-go` and
`make test` for Go changes. `make check` includes both alongside frontend/browser
verification; `make test` remains Go-only and does not download a linter.

Staticcheck is pinned to **`honnef.co/go/tools v0.8.2`** in the Makefile and invoked
with `go run ...@version`, so no globally installed Staticcheck is required or used.
The first lint run needs network access to download the tool and its dependencies;
subsequent runs use the Go cache. This does not add tooling dependencies to the
application's `go.mod` or `go.sum`. Keep the pin compatible with the project's Go
version when upgrading it. The standard Staticcheck checks are enabled without a
custom rule suppression file.

The formatting commands include tests and untracked Go source, support paths with
spaces, and skip `node_modules`, `vendor`, `.git`, `dist` directories and files with
the standard `// Code generated ... DO NOT EDIT.` marker. Analysis/tests also
exclude dependency packages under `node_modules`; normal Go package discovery
excludes vendored packages. `make fmt-check-go` is read-only; use `make fmt-go` to
apply formatting.

Tests cover persistence, hierarchy validation, status transitions, dependency cycles, deletion rules, REST filtering, origin checks, SSE notifications, and real MCP client/server round trips. Execution tests cover legacy migrations, atomic/no-op/external writes, reopen/review durations, missing starts, UTC bucket boundaries, and project attribution. Archive tests cover schema upgrades/marker recovery, database constraints, REST/MCP round trips, preserved history/metrics, live listing removal/restoration, direct-page editing, search, assignment options, and mobile use. Browser tests use their own temporary database.

Ready-work tests cover cross-project blockers, completed/archived epics, ordering/scopes, stale selections, explicit empty results, concurrent claims through independent stores and processes, history/timer anchors, notifications, and REST/MCP validation.

Work-log tests cover database migrations/marker repair, persistence, append-only database constraints and ticket deletion, independent concurrent writers, input limits, handoff rollback atomicity, history/timer preservation, REST and HTTP/stdio MCP. Browser regressions cover chronological mixed entries, live remote appends/draft preservation, handoff forms/status, retries, Markdown safety, archives, ticket navigation, both themes and mobile layouts.

Deletion tests cover safe defaults, force/token validation, same-count scope
replacement, cross-process writer serialization, rollback on parent-delete failure,
archived descendants, surviving external tickets/readiness, HTTP and HTTP/stdio MCP.
Browser tests cover force gating, stale re-confirmation, one active focus trap,
draft cancellation, in-flight dismissal/duplicate guards, error recovery without
write retries, parent navigation, and mobile dark-mode modal bounds.

Dependency-map model tests cover deterministic non-overlapping fork/join layout, overhead routing and separate connection ports for long arrows, global readiness, external/archive expansion, chain focus versus siblings, hidden completed blockers, empty graphs, cycle recovery and iterative 4,000-ticket chains. They run with `npm test`; `make check` explicitly runs both unit and browser suites. Browser tests compare map readiness with the backend, verify arrow direction, live claims/status/link/epic/deletion changes, direct URLs/history, keyboard selection and ticket links, zoom/fit/scroll, safe titles, empty/archive states and both mobile themes.

Frontend tests also cover typed API errors/cancellation, hash routing, modal focus,
dirty-field editor updates, and live-data hooks. Playwright cases have independent
temporary databases/servers/contexts, including a real external stdio log-update
case. Controlled network checks verify that healthy initial ticket loading and note
submission avoid duplicate workspace reads while preserving necessary trailing reads.

## Documentation

Update the guides, API/MCP reference and agent templates with behavior changes.
Follow the [site guide](site/README.md). Run `npm --prefix site run check` and
`npm --prefix site run test:browser` before handoff.
