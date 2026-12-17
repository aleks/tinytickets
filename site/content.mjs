import { app } from './app.mjs'
// The website renders the same Markdown files shipped to users and agents.
export const navigation = [
  {
    label: 'Start',
    pages: ['index', 'getting-started', 'writing', 'environment'],
  },
  {
    label: 'Connect',
    pages: ['api', 'mcp', 'reference', 'agents', 'opencode', 'claude-code', 'codex', 'cursor'],
  },
  { label: 'Agent workflow', pages: ['approaches', 'verification', 'hooks'] },
  ...(app.guides.length
    ? [{ label: 'Illustrated guides', pages: app.guides.map((page) => page.slug) }]
    : []),
  { label: 'Contribute', pages: ['development', 'website'] },
]
export const pages = [
  {
    slug: 'index',
    title: 'Overview',
    source: 'docs/README.md',
    description: app.summary,
    gallery: true,
  },
  {
    slug: 'getting-started',
    title: 'Getting started',
    source: 'docs/getting-started.md',
    description: `Build ${app.name} and start a local workspace.`,
  },
  { slug: 'writing', title: 'User guide', source: 'docs/user-guide.md', description: app.guide },
  ...app.guides,
  {
    slug: 'environment',
    title: 'Environment and safety',
    source: 'docs/environment.md',
    description: 'Choose database paths, transports, security boundaries and backups.',
  },
  {
    slug: 'api',
    title: 'HTTP API',
    source: 'docs/reference.md',
    sectionsFromReference: ['HTTP API'],
    description: 'Read the workspace, send requests and handle errors.',
  },
  {
    slug: 'mcp',
    title: 'MCP tools',
    source: 'docs/reference.md',
    sectionsFromReference: ['MCP', 'Safe agent use'],
    description: 'Choose a transport and check tool arguments, results and safety rules.',
  },
  {
    slug: 'reference',
    title: 'Full reference',
    source: 'docs/reference.md',
    description: 'Domain rules, HTTP API and MCP tools in one document.',
  },
  {
    slug: 'agents',
    title: 'Agent setup',
    source: 'docs/setup-for-agents.md',
    description: 'Configure an approved coding client with scoped policy and optional skills.',
  },
  {
    slug: 'opencode',
    title: 'OpenCode V2',
    source: 'docs/agents/opencode.md',
    description: `Configure ${app.name} MCP, policy and skills in OpenCode V2.`,
  },
  {
    slug: 'claude-code',
    title: 'Claude Code',
    source: 'docs/agents/claude-code.md',
    description: `Configure ${app.name} MCP, policy and skills in Claude Code.`,
  },
  {
    slug: 'codex',
    title: 'Codex',
    source: 'docs/agents/codex.md',
    description: `Configure ${app.name} MCP and agent instructions in Codex.`,
  },
  {
    slug: 'cursor',
    title: 'Cursor',
    source: 'docs/agents/cursor.md',
    description: `Configure ${app.name} MCP and always-applied policy in Cursor.`,
  },
  {
    slug: 'approaches',
    title: 'Integration approaches',
    source: 'docs/approaches.md',
    description: 'Choose between stdio, HTTP, repository instructions and optional agent skills.',
  },
  {
    slug: 'verification',
    title: 'Verify a connection',
    source: 'docs/verification.md',
    description: 'Verify safely with read-only tools before approved write checks.',
  },
  {
    slug: 'hooks',
    title: 'Hooks and plugins',
    source: 'docs/hooks-and-plugins.md',
    description: 'Understand the boundaries of optional client automation.',
  },
  {
    slug: 'development',
    title: 'Developer guidelines',
    source: 'CONTRIBUTING.md',
    description:
      'Go and React quality gates, isolated tests, API/MCP contracts and conventional commits.',
  },
  {
    slug: 'website',
    title: 'Documentation website',
    source: 'site/README.md',
    description: 'Build, preview, verify and publish the separate static documentation site.',
  },
]
