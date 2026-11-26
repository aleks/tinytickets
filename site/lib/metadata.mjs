export const defaultSiteURL = 'https://aleks.github.io/tinytickets/'

export function normalizeSiteURL(value) {
  const url = new URL(value)
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTP(S) site URL without credentials, a query, or a fragment')
  }
  if (!url.pathname.endsWith('/')) url.pathname += '/'
  return url.href
}

const escape = (value) => String(value).replace(
  /[&<>"']/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
)

export function sharingMetadata(page, siteURL, image) {
  const base = normalizeSiteURL(siteURL)
  const canonical = new URL(page.slug === 'index' ? './' : `${page.slug}.html`, base).href
  const title = `${page.title} · TinyTickets documentation`
  const imageURL = new URL(`assets/screenshots/${image.file}`, base).href
  const graph = {
    'og:type': 'website',
    'og:site_name': 'TinyTickets documentation',
    'og:title': title,
    'og:description': page.description,
    'og:url': canonical,
    'og:image': imageURL,
    'og:image:type': 'image/png',
    'og:image:width': image.width,
    'og:image:height': image.height,
    'og:image:alt': image.alt,
  }
  const twitter = {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': page.description,
    'twitter:image': imageURL,
    'twitter:image:alt': image.alt,
  }
  return [
    `<link rel="canonical" href="${escape(canonical)}">`,
    ...Object.entries(graph).map(([key, value]) => `<meta property="${key}" content="${escape(value)}">`),
    ...Object.entries(twitter).map(([key, value]) => `<meta name="${key}" content="${escape(value)}">`),
  ].join('\n  ')
}
