import { app } from '../app.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (file) => readFile(new URL('../../' + file, import.meta.url), 'utf8')

test('each client guide offers both transports, policy and verification', async () => {
  for (const client of ['opencode', 'claude-code', 'codex', 'cursor']) {
    const guide = await read(`docs/agents/${client}.md`)
    for (const term of [
      '-mcp-stdio',
      `http://127.0.0.1:${app.appPort}/mcp`,
      'repository-policy.md',
      'verification.md',
    ])
      assert.ok(guide.includes(term), `${client}: missing ${term}`)
  }
})
