import { illustratedGuides } from './illustrated.mjs'
export const app = {
  mcpDirectory: 'internal/app',
  toolCount: 21,
  id: 'tinytickets',
  name: 'TinyTickets',
  icon: 'paper-trail.svg',
  port: 4173,
  appPort: 8080,
  preview: '03-project-board.png',
  summary: 'Track work with projects, epics, tickets, dependencies and review handoffs.',
  guide: 'Organize work, trace dependencies and interpret execution metrics.',
  skills: ['tinytickets'],
  openapi: false,
  guides: illustratedGuides(),
  siteURL: 'https://aleks.github.io/tinytickets/',
  aliases: { start: 'getting-started' },
}
