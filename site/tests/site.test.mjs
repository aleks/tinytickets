import { app } from '../app.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir, mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises'
import { join, resolve, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { build, output, siteURL } from '../build.mjs'
import { render } from '../lib/markdown.mjs'
import { siteServer } from '../lib/server.mjs'

const root = fileURLToPath(new URL('../../', import.meta.url))
const decode = (s) =>
  s
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
async function files(dir) {
  const result = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) result.push(...(await files(join(dir, entry.name))))
    else result.push(join(dir, entry.name))
  }
  return result.sort()
}

test('all generated local links, fragments, images and active navigation are valid', async () => {
  const manifest = JSON.parse(await readFile(join(output, 'build.json'), 'utf8'))
  assert.equal(manifest.pages.length, 17 + app.guides.length)
  for (const page of manifest.pages) {
    const html = await readFile(join(output, page.file), 'utf8')
    assert.equal((html.match(/<h1>/g) || []).length, 1)
    assert.equal((html.match(/aria-current="page"/g) || []).length, 2)
    assert.ok(!/<script\b/i.test(html))
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(new Set(ids).size, ids.length)
    for (const [, raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const href = decode(raw)
      if (/^[a-z]+:/i.test(href)) continue
      const [path, fragment] = href.split('#')
      const target = join(output, path || page.file)
      const text = await readFile(target)
      if (fragment) {
        assert.ok(text.toString().includes(`id="${fragment}"`), `${page.file}: missing ${href}`)
      }
    }
  }
  for (const image of manifest.screenshots) {
    assert.ok(image.alt && image.caption && image.width > 0 && image.height > 0)
    assert.deepEqual(
      await readFile(join(output, 'assets/screenshots', image.file)),
      await readFile(join(root, 'site/screenshots', image.file)),
    )
  }
})

test('authored Markdown links resolve within the repository', async () => {
  for (const file of [
    ...(await files(join(root, 'docs'))),
    join(root, 'README.md'),
    join(root, 'CONTRIBUTING.md'),
    join(root, 'site/README.md'),
  ].filter((f) => f.endsWith('.md'))) {
    const text = await readFile(file, 'utf8')
    for (const [, href] of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      if (/^[a-z]+:/i.test(href) || href.startsWith('#')) continue
      const path = resolve(dirname(file), href.split('#')[0])
      await readFile(path)
    }
  }
})

test('published tools, contracts and skills match their sources', async () => {
  const server = join(root, app.mcpDirectory)
  const sources = (await readdir(server)).filter(
    (file) => file.endsWith('.go') && !file.endsWith('_test.go'),
  )
  const code = (
    await Promise.all(sources.map((file) => readFile(join(server, file), 'utf8')))
  ).join('\n')
  const reference = await readFile(join(output, 'mcp.html'), 'utf8')
  // TinyTickets registers delete tools from a table; other registrations use literal names.
  const names = [...code.matchAll(/(?:add\(server, |addTool\(s, |{(?="delete_))"([a-z_]+)"/g)].map(
    (match) => match[1],
  )
  assert.equal(names.length, app.toolCount)
  const documented = [...reference.matchAll(/<tr><td><code>([a-z_]+)<\/code>/g)].map(
    (match) => match[1],
  )
  assert.deepEqual(documented.sort(), names.sort())
  if (app.openapi) {
    const api = await readFile(join(output, 'api.html'), 'utf8')
    const contract = JSON.parse(await readFile(join(root, 'docs/openapi.json'), 'utf8'))
    const routes = [
      ...api.matchAll(/<tr><td>(GET|POST|DELETE|PATCH)<\/td><td><code>([^?<]+)/g),
    ].map(([, method, path]) => `${method} ${path}`)
    const expected = Object.entries(contract.paths).flatMap(([path, methods]) =>
      Object.keys(methods).map((method) => `${method.toUpperCase()} ${path}`),
    )
    assert.deepEqual(routes.sort(), expected.sort())
    assert.deepEqual(
      await readFile(join(output, 'openapi.json')),
      await readFile(join(root, 'docs/openapi.json')),
    )
  }
  const catalog = JSON.parse(await readFile(join(output, 'skills/index.json'), 'utf8'))
  assert.deepEqual(
    catalog.skills.map((skill) => skill.name),
    app.skills,
  )
  for (const skill of catalog.skills) {
    assert.ok(skill.version)
    const actual = await readFile(join(output, 'skills', skill.name, 'SKILL.md'))
    assert.deepEqual(
      actual,
      await readFile(join(root, 'docs/templates', skill.name + '-skill/SKILL.md')),
    )
  }
})

test('builder is deterministic and refuses unknown or symlink output', async () => {
  const directory = await mkdtemp(join(tmpdir(), `${app.id}-site-test-`))
  try {
    const target = join(directory, 'built')
    await build({ outDir: target, url: `https://docs.example.test/${app.id}/` })
    const before = await Promise.all(
      (await files(target)).map(async (p) => [p.slice(target.length), await readFile(p)]),
    )
    await build({ outDir: target, url: `https://docs.example.test/${app.id}/` })
    for (const [path, data] of before) assert.deepEqual(await readFile(target + path), data)
    const html = await readFile(join(target, 'writing.html'), 'utf8')
    assert.ok(html.includes(`https://docs.example.test/${app.id}/writing.html`))
    const unknown = join(directory, 'unknown')
    await mkdir(unknown)
    await writeFile(join(unknown, 'keep.txt'), 'preserve')
    await assert.rejects(build({ outDir: unknown }), /marker/)
    assert.equal(await readFile(join(unknown, 'keep.txt'), 'utf8'), 'preserve')
    const linked = join(directory, 'linked')
    await symlink(target, linked, 'dir')
    await assert.rejects(build({ outDir: linked }), /marker/)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})

test('renderer escapes raw HTML and rejects executable links', () => {
  assert.match(render('<script>alert(1)</script>').html, /&lt;script&gt;/)
  assert.throws(() => render('[bad](javascript:alert)'), /Unsafe/)
  assert.throws(() => render('[bad](java\tscript:alert)'), /Unsafe/)
  assert.throws(() => render('```\nunclosed'), /Unclosed/)
  assert.throws(() => render('## Same\n\n## Same'), /Duplicate/)
  assert.equal(siteURL('https://example.test/docs'), 'https://example.test/docs/')
  for (const url of [
    'file:///tmp',
    'https://user:secret@example.test',
    'https://example.test/?x=1',
    'https://example.test/#secret',
  ])
    assert.throws(() => siteURL(url))
})

test('static preview supports subpaths, HEAD and denies hidden files and writes', async () => {
  const server = siteServer(output, `/${app.id}/`)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  try {
    const url = `http://127.0.0.1:${server.address().port}`
    for (const path of [`/${app.id}/`, `/${app.id}/api.html`, `/${app.id}/skills/index.json`])
      assert.equal((await fetch(url + path)).status, 200)
    assert.equal(
      (await fetch(url + `/${app.id}/`, { method: 'HEAD' })).headers.get('x-content-type-options'),
      'nosniff',
    )
    assert.equal((await fetch(url + `/${app.id}/`, { method: 'POST' })).status, 405)
    assert.equal((await fetch(url + `/${app.id}/.${app.id}-docs-generated`)).status, 404)
    assert.equal((await fetch(url + '/api/workspace')).status, 404)
    assert.equal((await fetch(url + `/${app.id}/%E0%A4%A`)).status, 400)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})
