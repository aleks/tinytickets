// Restricted renderer for the authored documentation subset, not a general HTML parser.
// All source text is escaped. Raw HTML and executable link schemes are never emitted.
export const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const slug = (text) =>
  text
    .replace(/[`*]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export function inline(text, link = (value) => value) {
  const pattern = /`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g
  let result = '',
    offset = 0
  for (const match of text.matchAll(pattern)) {
    result += escape(text.slice(offset, match.index))
    if (match[1] !== undefined) result += `<code>${escape(match[1])}</code>`
    else if (match[2] !== undefined) {
      const href = link(match[3].trim())
      const normalized = href.replace(/[\u0000-\u0020\u007f]/g, '')
      if (
        (/^[a-z][a-z0-9+.-]*:/i.test(normalized) && !/^(?:https?|mailto):/i.test(normalized)) ||
        normalized.startsWith('//')
      )
        throw new Error(`Unsafe documentation link: ${href}`)
      result += `<a href="${escape(href)}">${inline(match[2], link)}</a>`
    } else if (match[4] !== undefined) result += `<strong>${escape(match[4])}</strong>`
    else result += `<em>${escape(match[5])}</em>`
    offset = match.index + match[0].length
  }
  return result + escape(text.slice(offset))
}

export function render(markdown, link) {
  const lines = markdown.replace(/\r/g, '').split('\n'),
    toc = [],
    ids = new Set()
  let html = '',
    i = 0
  const cells = (line) =>
    line
      .trim()
      .replace(/^\||\|$/g, '')
      .split(/(?<!\\)\|/)
      .map((cell) => cell.trim().replaceAll('\\|', '|'))
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }
    if (line.startsWith('```')) {
      let code = ''
      i++
      while (i < lines.length && !lines[i].startsWith('```')) code += lines[i++] + '\n'
      if (i === lines.length) throw new Error('Unclosed code fence')
      i++
      html += `<pre><code>${escape(code.trimEnd())}</code></pre>`
      continue
    }
    const heading = /^(#{1,4}) (.+)$/.exec(line)
    if (heading) {
      i++
      const level = heading[1].length
      if (level === 1) continue
      const id = slug(heading[2])
      if (ids.has(id)) throw new Error(`Duplicate heading: ${id}`)
      ids.add(id)
      if (level === 2) toc.push({ id, title: heading[2].replace(/[`*]/g, '') })
      html += `<h${level} id="${id}">${inline(heading[2], link)}</h${level}>`
      continue
    }
    if (line.trim().startsWith('|') && /^\s*\|?\s*:?-+/.test(lines[i + 1] || '')) {
      const headers = cells(line)
      i += 2
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]))
      html += `<div class="table-wrap" role="region" aria-label="Reference table" tabindex="0"><table><caption>${escape(toc.at(-1)?.title || headers[0])}</caption><thead><tr>${headers.map((h) => `<th scope="col">${inline(h, link)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((c) => `<td>${inline(c, link)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      continue
    }
    if (/^\s*(?:- |\d+\. )/.test(line)) {
      const ordered = /^\s*\d+\./.test(line),
        tag = ordered ? 'ol' : 'ul'
      const items = []
      while (i < lines.length && /^\s*(?:- |\d+\. )/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*(?:- |\d+\. )/, '')
        while (
          i < lines.length &&
          /^\s{2,}\S/.test(lines[i]) &&
          !/^\s*(?:- |\d+\. )/.test(lines[i])
        )
          item += ' ' + lines[i++].trim()
        items.push(item)
      }
      html += `<${tag}>${items.map((item) => `<li>${inline(item, link)}</li>`).join('')}</${tag}>`
      continue
    }
    if (line.startsWith('> ')) {
      html += `<blockquote><p>${inline(line.slice(2), link)}</p></blockquote>`
      i++
      continue
    }
    const paragraph = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(?:#{1,4} |```|\|)|^\s*(?:- |\d+\. )/.test(lines[i])
    )
      paragraph.push(lines[i++].trim())
    if (!paragraph.length) paragraph.push(lines[i++])
    html += `<p>${inline(paragraph.join(' '), link)}</p>`
  }
  return { html, toc }
}
