# Get started

## Run

Requires Go 1.26+ to build. The built frontend is checked in, so Node is not required unless you change it.

```sh
go build -o tinytickets .
./tinytickets
```

Open **http://127.0.0.1:8080**.

```sh
./tinytickets --addr 127.0.0.1:9000 --db /path/to/tickets.db
./tinytickets --help
```

The database defaults to `~/.tinytickets/tinytickets.db`. Parent directories are created automatically. New database files are private to your user. Changes persist immediately. To back up a running database, use SQLite's backup command (for example, `sqlite3 ~/.tinytickets/tinytickets.db '.backup backup.db'`), rather than copying only the `.db` file while WAL writes are active. Alternatively, stop **all** processes using the database before copying it.

**Security:** TinyTickets is a single-user application without authentication. It binds to loopback by default, rejects cross-origin API/MCP requests, and checks the Host header on local-only listeners. Do not expose it to untrusted networks. Use an authenticated reverse proxy if remote access is needed. MCP clients have full access to the selected database; only connect trusted agents.

## Create your first ticket

1. Create a project and add an epic for a specific goal.
2. Add a Todo ticket with a title and a short description of the expected result.
3. Open the ticket and add dependencies before you start work.
4. Move it to In progress. Record decisions in the work log.

## Connect another client

Use the [agent setup guide](setup-for-agents.md) for MCP or the
[HTTP API](reference.md#http-api) for scripts. Check the database path first.
