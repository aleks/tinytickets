import { escape } from './lib/markdown.mjs'
import manifest from './screenshots/manifest.json' with { type: 'json' }

function figure(file, alt, caption) {
  const image = manifest.screenshots.find((item) => item.file === file)
  if (!image) throw new Error(`Unknown screenshot: ${file}`)
  return `<figure class="screenshot"><a href="assets/screenshots/${file}"><img loading="lazy" src="assets/screenshots/${file}" width="${image.viewport.width}" height="${image.viewport.height}" alt="${escape(alt)}"></a><figcaption>${escape(caption)}</figcaption></figure>`
}
function gallery(items) {
  return `<div class="gallery">${items.map((args) => figure(...args)).join('')}</div>`
}
export function illustratedGuides() {
  return [
    {
      slug: 'work',
      title: 'Projects and boards',
      group: 'Use TinyTickets',
      description:
        'Understand projects, epics, ticket status, board filters, and current-column timers.',
      lead: 'A project contains epics. An epic contains tickets. Each ticket describes one unit of work.',
      sections: [
        {
          id: 'hierarchy',
          title: 'Organize the work',
          html: `
          <ol><li>Create a project for a product or work area.</li><li>Create an epic for a related group of tasks.</li><li>Create a ticket for each task.</li></ol>
          <p>Every epic must belong to a project. Every ticket must belong to an epic.</p>
          ${figure('02-projects.png', 'Three project cards with the number of visible epics.', 'Use the Projects page to open a project. Archived epics are not included in these visible counts.')}`,
        },
        {
          id: 'status',
          title: 'Use the four status columns',
          html: `
          <div class="table-scroll"><table><caption>Ticket status</caption><thead><tr><th scope="col">Status</th><th scope="col">Meaning</th></tr></thead><tbody>
            <tr><th scope="row">Todo</th><td>The ticket has not started, or it was returned to the queue.</td></tr>
            <tr><th scope="row">In progress</th><td>Work is in progress.</td></tr>
            <tr><th scope="row">Ready for review</th><td>The work is available for a reviewer.</td></tr>
            <tr><th scope="row">Done</th><td>The work is complete.</td></tr>
          </tbody></table></div>
          <p>Drag a card to change its status. You can also change status on the ticket page.</p>
          <p>Dependencies provide information. Ordinary status changes do not enforce dependency readiness.</p>`,
        },
        {
          id: 'views',
          title: 'Select a board scope',
          html: `
          <ul><li>The overview shows work from active epics across projects.</li><li>A project board shows its unarchived epics and tickets.</li><li>An epic board shows tickets from that epic.</li></ul>
          <p>Completed epics are hidden from the overview. They remain available on their project page. Use search to narrow the displayed work.</p>
          ${figure('05-epic-board.png', 'A board that shows only tickets in the Workspace experience epic.', 'An epic board reduces the displayed scope without moving tickets.')}`,
        },
        {
          id: 'timers',
          title: 'Read the card timer',
          html: `
          <p>In progress and Ready for review cards show time in the <strong>current column</strong>. A move to another column resets that counter.</p>
          <p>Editing a title does not reset the counter. Reloading the page does not reset it. Todo and Done cards have no timer.</p>
          <p>If the column start time is unknown, the application shows that timing is unavailable. It does not infer a start from the last edit.</p>`,
        },
        {
          id: 'appearance',
          title: 'Change the application appearance',
          html: `
          <p>Use the theme control at the bottom of the application sidebar to select light or dark mode. Select <strong>Choose accent color</strong> to change the accent.</p>
          <p>On a narrow screen, open the navigation to reach these controls. Appearance preferences stay in the browser. They do not change the application database.</p>
          ${figure('17-appearance-controls-dark.png', 'The application in dark mode with its accent-color choices open.', 'Application appearance controls. This documentation website follows your system theme.')}`,
        },
      ],
    },
    {
      slug: 'tickets',
      title: 'Tickets and reviews',
      group: 'Use TinyTickets',
      description:
        'Use rich ticket descriptions, append-only work logs, and structured review handoffs.',
      lead: 'Keep the task specification in the description. Add progress and review context to the work log.',
      sections: [
        {
          id: 'description',
          title: 'Write the specification',
          html: `
          <p>Open a ticket from the board. Select its title in the editor to open the full ticket page.</p>
          <p>Descriptions support Markdown, tables, task lists, and Mermaid diagrams. The details panel shows status, epic, timestamps, and dependencies.</p>
          ${figure('06-ticket-markdown-mermaid.png', 'A ticket page with a checklist, sequence diagram, table, details panel, and work log.', 'The full ticket page keeps the specification and recorded updates together.')}`,
        },
        {
          id: 'notes',
          title: 'Add a work note',
          html: `
          <ol><li>Open <strong>Add an update</strong> on the ticket page.</li><li>Select <strong>Work note</strong>.</li><li>Record progress, a decision, a blocker, or a verification result.</li><li>Select <strong>Add log entry</strong>.</li></ol>
          <p>Entries are append-only. To correct an entry, add another entry. A note does not change ticket status or reset its timer.</p>
          <p>An author label is informational. It does not verify a person's identity.</p>`,
        },
        {
          id: 'handoff',
          title: 'Prepare a review handoff',
          html: `
          <p>Select <strong>Review handoff</strong> as the update type. Supply a summary and verification results. Add references and review notes if they are useful.</p>
          <p>Saving the handoff adds an entry and moves the ticket to Ready for review in one operation.</p>
          <p>A handoff does not approve the work. If the ticket is already in review, another handoff does not reset its review timer.</p>
          ${figure('07-work-log-review-handoff.png', 'A work note followed by a review handoff with verification, references, and review notes.', 'The handoff preserves the earlier note. This example describes fictional verification work.')}`,
        },
        {
          id: 'changes',
          title: 'Keep the review record',
          html: `
          <p>If review requires more work, return the ticket to In progress. Add the reason to the log.</p>
          <p>The current-column timer restarts. Execution history retains the earlier work and review intervals.</p>
          <p>When work is complete and verified, move the ticket to Done. Use the <a href="progress.html">Progress page</a> to inspect the recorded intervals.</p>`,
        },
      ],
    },
    {
      slug: 'dependencies',
      title: 'Dependencies',
      group: 'Use TinyTickets',
      description:
        'Inspect blockers, ready tickets, dependency chains, and context from other projects or archives.',
      lead: 'A dependency link points from a blocking ticket to the ticket that it blocks. Use the map to inspect the chain.',
      sections: [
        {
          id: 'links',
          title: 'Connect related tickets',
          html: `
          <p>Add a dependency in the ticket editor. One ticket can block several tickets. A ticket can also depend on several blockers.</p>
          <p>The server rejects dependency cycles. Links can cross epic and project boundaries.</p>
          ${figure('08-dependency-map.png', 'A left-to-right graph with completed prerequisites, active blockers, ready work, and external context.', 'Arrows point from blocker to dependent. The legend explains the line styles.')}`,
        },
        {
          id: 'ready',
          title: 'Identify ready work',
          html: `
          <p>A ticket is ready to start only when all these conditions are true:</p>
          <ul><li>Its status is Todo.</li><li>Its epic is unfinished and unarchived.</li><li>Every blocking ticket is Done.</li></ul>
          <p>Completing or archiving a blocker's epic does not satisfy the dependency. The blocking ticket must be Done.</p>
          <p>A blocked badge can also appear on active work if an unfinished blocker exists.</p>`,
        },
        {
          id: 'chain',
          title: 'Inspect a dependency chain',
          html: `
          <ol><li>Open the project's <strong>Dependencies</strong> tab.</li><li>Select a ticket.</li><li>Read its blockers and dependents in the details panel.</li><li>Use the chain filter to hide unrelated tickets.</li></ol>
          <p>Use Fit width, zoom, and scrolling to inspect large maps. Keyboard users can focus a ticket and press Enter.</p>
          ${figure('09-dependency-chain-dark.png', 'A selected launch ticket with its highlighted prerequisite chain and blocker panel.', 'The selected chain includes a platform ticket from another project.')}`,
        },
        {
          id: 'context',
          title: 'Keep hidden blockers visible',
          html: `
          <p>Directly linked tickets from other projects or hidden archives appear as dashed context cards.</p>
          <p>Use <strong>Expand external chains</strong> to inspect more connected work. Use <strong>Include archived epics</strong> to show otherwise hidden local archive tickets.</p>
          <p>Hide done tickets removes those cards and arrows from the view. It does not change readiness calculations.</p>`,
        },
      ],
    },
    {
      slug: 'progress',
      title: 'Execution insights',
      group: 'Use TinyTickets',
      description:
        'Read observed work and review intervals, completion metrics, and the limits of execution history.',
      lead: 'Open a project and select Progress. The page shows recorded execution, not a schedule or an estimate of effort.',
      sections: [
        {
          id: 'metrics',
          title: 'Read the summary metrics',
          html: `
          <ul><li><strong>Completed tickets:</strong> completed tickets compared with all project tickets.</li><li><strong>Active tickets:</strong> tickets In progress or Ready for review.</li><li><strong>Blocked tickets:</strong> unfinished tickets with unfinished blockers.</li><li><strong>Median completion time:</strong> sampled elapsed time from a known work start to completion.</li><li><strong>Observed work / review:</strong> summed recorded time in those columns.</li><li><strong>Oldest active ticket:</strong> elapsed time since a known lifecycle start, among active tickets with full history.</li></ul>
          <p>Parallel tickets overlap in time. Their sum is not project wall-clock time or agent effort.</p>
          ${figure('10-execution-insights.png', 'Summary metrics, a ticket execution timeline, not-started tickets, and daily completion counts.', 'The demo records real intervals over minutes. It does not contain backdated days of activity.')}`,
        },
        {
          id: 'timeline',
          title: 'Inspect the execution timeline',
          html: `
          <p>Expand an epic to inspect its tickets. Use the range control to change the displayed time span.</p>
          <p>The timeline retains repeated work and review intervals. An ongoing interval continues until the ticket changes status.</p>
          <p>The timeline is not a plan. It shows recorded status changes.</p>`,
        },
        {
          id: 'history',
          title: 'Distinguish missing history from zero time',
          html: `
          <p>A ticket can have incomplete recorded history. Unknown start times remain unavailable and are excluded from start-dependent samples.</p>
          <p>New Todo tickets appear under Not started. Tickets without usable recorded execution appear under Timing unavailable.</p>
          <p>Recorded completions count a ticket once at its first observed completion. A later reopen does not create another first completion.</p>`,
        },
        {
          id: 'archives',
          title: 'Understand the project scope',
          html: `
          <p>Archived epics are hidden from timeline rows. They remain in aggregate metrics and recorded completion counts.</p>
          <p>Moving work changes its current project membership. Deleting work removes its contribution to reports.</p>
          <p>For exact sample and timing rules, use the <a href="writing.html#history-and-metric-definitions">metric reference</a>.</p>`,
        },
      ],
    },
    {
      slug: 'safety',
      title: 'Archive or delete work',
      group: 'Use TinyTickets',
      description:
        'Preserve completed work through archives, or confirm the permanent scope of a cascading delete.',
      lead: 'Archive work when you need to retain it. Delete work only when permanent removal is intended.',
      sections: [
        {
          id: 'archive',
          title: 'Archive a completed epic',
          html: `
          <ol><li>Complete the epic.</li><li>Open the epic page.</li><li>Select <strong>Archive epic</strong>.</li></ol>
          <p>Archiving preserves tickets, links, status history, and work logs. Direct epic and ticket links remain available.</p>
          <p>Use <strong>Show archived epics</strong> beside the project Epics heading to include archived cards in that list. Open an epic page to unarchive it.</p>
          <p>Unarchiving retains the completed state. Unarchive the epic before reopening it.</p>
          ${figure('13-project-archives-toggle.png', 'Archived and active epic cards in one project list with the archive toggle beside the heading.', 'The project toggle changes the epic list. It does not add archived tickets to the board.')}`,
        },
        {
          id: 'delete',
          title: 'Review the deletion scope',
          html: `
          <p>The deletion modal shows the resource name and aggregate impact. It does not list each child resource.</p>
          <p>Empty projects, empty epics, and tickets do not require force. Nonempty parents require an explicit <strong>Force delete</strong> selection.</p>
          <ul><li>Deleting a project can remove all its epics and tickets.</li><li>Deleting an epic can remove all its tickets.</li><li>Deleting tickets also removes their logs, handoffs, status history, and dependency links.</li></ul>
          <p>Completed and archived descendants are included. Linked tickets outside the selected hierarchy survive. Links to deleted tickets are removed. This can make some tickets ready.</p>
          ${figure('16-safe-force-delete.png', 'A project deletion modal with descendant counts, an external-link warning, and an explicit force checkbox.', 'This screenshot shows the confirmation only. No demo content was deleted.')}
          <div class="notice warning"><p><strong>Deletion has no undo.</strong> Deleted work no longer contributes to execution reports.</p></div>`,
        },
        {
          id: 'changes',
          title: 'Confirm a changed scope again',
          html: `
          <p>The server supplies a confirmation token with the preview. It checks that token inside the deletion transaction.</p>
          <p>If the scope changed, the server deletes nothing. The modal refreshes the preview and clears Force delete. Review the new impact before you confirm again.</p>
          <p>If a response is interrupted, do not assume the deletion failed. Refresh the state before another attempt. The application does not retry the write automatically.</p>`,
        },
        {
          id: 'api',
          title: 'Use the same safeguards with an agent',
          html: `
          <p>Call <code>get_deletion_preview</code> first. Nonempty parents require <code>force: true</code> and the reviewed <code>confirmation_token</code>.</p>
          <p>Force defaults to false. A preview does not grant permission to delete. An agent must not silently replace a stale token and retry.</p>
          <p>Use the <a href="api.html#deletion-previews-and-force-confirmation">deletion API reference</a> for request fields and error behavior.</p>`,
        },
      ],
    },
    {
      slug: 'screenshots',
      title: 'Screenshot reference',
      group: 'Reference',
      description:
        'Inspect real TinyTickets screenshots of boards, logs, dependencies, execution reports, archives, editors, and mobile views.',
      lead: 'These images show the application with three fictional projects. Select an image to open the full-size PNG.',
      sections: [
        {
          id: 'context',
          title: 'Understand the example data',
          html: `
          <p>The demo contains 7 epics, 24 tickets, and 20 dependency links. It includes 37 log entries and 8 review handoffs.</p>
          <p>The application recorded real status transitions during demo preparation. The timeline covers minutes, not invented days of activity.</p>
          <p>People, specifications, and verification narratives are fictional. The images do not claim real delivery results.</p>`,
        },
        {
          id: 'boards',
          title: 'Projects and boards',
          html: gallery([
            [
              '01-workspace-overview.png',
              'Workspace overview',
              'Active work across the three projects.',
            ],
            ['02-projects.png', 'Projects', 'Project cards and visible epic counts.'],
            ['03-project-board.png', 'Project board', 'All four statuses, blockers, and timers.'],
            ['04-platform-board-dark.png', 'Dark project board', 'The dark Slate appearance.'],
            ['05-epic-board.png', 'Epic board', 'Work scoped to one epic.'],
          ]),
        },
        {
          id: 'records',
          title: 'Tickets and records',
          html: gallery([
            [
              '06-ticket-markdown-mermaid.png',
              'Full ticket',
              'Rich content, details, and chronological notes.',
            ],
            [
              '07-work-log-review-handoff.png',
              'Work log and handoff',
              'Summary, verification, references, and review notes.',
            ],
            ['15-ticket-editor.png', 'Ticket editor', 'Fields and dependency controls.'],
          ]),
        },
        {
          id: 'execution',
          title: 'Dependencies and execution',
          html: gallery([
            ['08-dependency-map.png', 'Dependency map', 'Ready work and unresolved blockers.'],
            [
              '09-dependency-chain-dark.png',
              'Selected dependency chain',
              'Cross-project prerequisites and the details panel.',
            ],
            [
              '10-execution-insights.png',
              'Execution insights',
              'Observed intervals and completion counts.',
            ],
            [
              '11-platform-progress-dark.png',
              'Dark progress view',
              'Platform work and review timing.',
            ],
          ]),
        },
        {
          id: 'controls',
          title: 'Archives and controls',
          html: gallery([
            ['12-epics-and-archives.png', 'Epics and archives', 'The global epic listing.'],
            [
              '13-project-archives-toggle.png',
              'Project archive toggle',
              'Archived cards in the combined list.',
            ],
            ['14-archived-epic.png', 'Archived epic', 'Preserved work and restoration controls.'],
            [
              '16-safe-force-delete.png',
              'Deletion preview',
              'An impact preview; no deletion was submitted.',
            ],
            ['17-appearance-controls-dark.png', 'Appearance controls', 'Theme and accent choices.'],
          ]),
        },
        {
          id: 'mobile',
          title: 'Mobile views',
          html: gallery([
            ['18-mobile-ticket.png', 'Mobile ticket', 'Stacked rich content, log, and details.'],
            ['19-mobile-review-dark.png', 'Mobile review', 'A handoff in dark mode.'],
          ]),
        },
      ],
    },
  ]
}
