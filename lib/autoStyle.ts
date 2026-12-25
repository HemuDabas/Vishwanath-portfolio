/**
 * Portfolio Theme Auto-Styler for TipTap Editor.
 * Automatically transforms raw/pasted text or existing HTML into crisp,
 * theme-matched rich HTML using Vishavnath's signature mint highlights (<mark>),
 * strong key phrases, clean headings, and bullet lists.
 */

const HIGHLIGHT_PATTERNS: RegExp[] = [
  /\b(\d{1,3}\+?\s?(?:%|years?|yrs?|x|clients?|websites?|campaigns?|leads?))\b/gi,
  /\b(Core Web Vitals|Google Analytics 4|Google Analytics|GA4|Google Search Console|Search Console|Google Business Profile|Google My Business|GBP|GMB|Technical SEO|Local SEO|On-Page SEO|Off-Page SEO|SEO|AEO|GEO|SMO|Google Ads|Meta Ads|IndiaMART|TradeIndia|Justdial|ChatGPT|Gemini|Adobe Photoshop|CorelDRAW|Canva|B2B)\b/g,
]

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Applies <mark> highlights to high-signal keywords & metrics inside plain text.
 */
function styleInlineText(rawText: string): string {
  // Split around existing tags if caller passes HTML text node
  let out = rawText
  const placeholders: string[] = []

  for (const pattern of HIGHLIGHT_PATTERNS) {
    out = out.replace(pattern, (match) => {
      const idx = placeholders.length
      placeholders.push(`<mark>${match}</mark>`)
      return `__VN_MARK_${idx}__`
    })
  }

  // Emphasize "Label: value" prefix at the start of a line
  out = out.replace(/^([A-Z][A-Za-z0-9 &/-]{2,32}):(\s+)/, '<strong>$1:</strong>$2')

  // Restore placeholders (avoid nested marks)
  out = out.replace(/__VN_MARK_(\d+)__/g, (_, i: string) => placeholders[Number(i)] || '')
  return out
}

/**
 * Auto-styles plain pasted text (multi-line, bullet lines, or headings).
 */
export function autoStylePlainText(raw: string): string {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) return '<p></p>'

  const blocks: string[] = []
  let listBuffer: string[] = []

  const flushList = () => {
    if (listBuffer.length > 0) {
      blocks.push(`<ul>${listBuffer.map((item) => `<li>${item}</li>`).join('')}</ul>`)
      listBuffer = []
    }
  }

  const bulletRe = /^(?:[-•*▸►➤➢→]|\d+[.)])\s+(.*)$/

  for (const line of lines) {
    const bulletMatch = line.match(bulletRe)
    if (bulletMatch) {
      listBuffer.push(styleInlineText(escapeHtml(bulletMatch[1].trim())))
      continue
    }

    flushList()

    // Short ALL-CAPS or trailing colon line -> themed subheading
    const isHeading =
      line.length <= 48 &&
      ((line === line.toUpperCase() && /[A-Z]{3}/.test(line)) ||
        (line.endsWith(':') && !line.includes('.')))

    if (isHeading) {
      const clean = line.replace(/:$/, '')
      blocks.push(`<h3>${escapeHtml(clean)}</h3>`)
    } else {
      blocks.push(`<p>${styleInlineText(escapeHtml(line))}</p>`)
    }
  }

  flushList()
  return blocks.join('')
}

/**
 * Auto-styles an existing HTML string produced by TipTap without breaking
 * its structure or nesting <mark> tags.
 */
export function autoStyleHtml(html: string): string {
  if (!html || !html.trim()) return '<p></p>'

  // Browser DOM path (used inside TipTap client component)
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')

    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement
        if (!parent) return
        if (['MARK', 'CODE', 'SCRIPT', 'STYLE', 'H1', 'H2', 'H3'].includes(parent.tagName)) {
          return
        }
        const text = node.textContent || ''
        if (!text.trim()) return

        const styled = styleInlineText(escapeHtml(text))
        if (styled !== escapeHtml(text)) {
          const span = doc.createElement('span')
          span.innerHTML = styled
          parent.replaceChild(span, node)
        }
        return
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        const children = Array.from(node.childNodes)
        children.forEach(walk)
      }
    }

    // If the user pasted a single paragraph with <br> line breaks starting with bullets, convert them
    const rawTextOnly = doc.body.textContent || ''
    if (doc.body.children.length === 1 && doc.body.children[0].tagName === 'P') {
      const pHtml = doc.body.children[0].innerHTML
      if (/(?:<br\s*\/?>\s*[-•*▸►])/i.test(pHtml)) {
        const converted = pHtml.replace(/<br\s*\/?>/gi, '\n')
        const temp = doc.createElement('div')
        temp.innerHTML = converted
        return autoStylePlainText(temp.textContent || rawTextOnly)
      }
    }

    walk(doc.body)

    // Unwrap temporary <span> wrappers created during text replacement
    doc.body.querySelectorAll('span').forEach((span) => {
      if (!span.getAttribute('style') && !span.getAttribute('class')) {
        const frag = doc.createDocumentFragment()
        while (span.firstChild) frag.appendChild(span.firstChild)
        span.replaceWith(frag)
      }
    })

    return doc.body.innerHTML || '<p></p>'
  }

  return autoStylePlainText(html.replace(/<[^>]+>/g, '\n'))
}

/**
 * Strips all <mark> highlights if user wants clean un-highlighted copy.
 */
export function clearHighlights(html: string): string {
  return html.replace(/<\/?mark[^>]*>/gi, '')
}
