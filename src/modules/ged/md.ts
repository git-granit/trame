// Conversion Markdown -> HTML (contenu WYSIWYG) et HTML -> Markdown (export)
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const inl = (s: string) =>
  esc(s)
    .replace(/\[\[(.+?)\]\]/g, '<span class="ged-chip" contenteditable="false">→ $1</span>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')

const isBlock = (l: string) => /^(#{1,3}\s|>|\||\s*[-*]\s|\d+\.\s|---+$)/.test(l)

export function md2html(src: string): string {
  const L = src.split('\n')
  let out = ''
  let i = 0
  while (i < L.length) {
    const l = L[i]
    let m: RegExpMatchArray | null
    if (!l.trim()) { i++; continue }
    if ((m = l.match(/^(#{1,3})\s+(.*)/))) { out += `<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`; i++; continue }
    if (/^---+$/.test(l)) { out += '<hr>'; i++; continue }
    if (l.startsWith('>')) {
      const b: string[] = []
      while (i < L.length && L[i].startsWith('>')) { b.push(L[i].replace(/^>\s?/, '')); i++ }
      out += `<blockquote><p>${inl(b.join(' '))}</p></blockquote>`
      continue
    }
    if (l.startsWith('|')) {
      let rows: string[] = []
      while (i < L.length && L[i].startsWith('|')) { rows.push(L[i]); i++ }
      const cells = rows.filter((r) => !/^\|[\s\-:|]+\|?$/.test(r)).map((r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
      out += '<table class="table"><thead><tr>' + cells[0].map((c) => `<th>${inl(c)}</th>`).join('') + '</tr></thead><tbody>' +
        cells.slice(1).map((r) => '<tr>' + r.map((c) => `<td>${inl(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>'
      continue
    }
    if (/^\s*[-*]\s/.test(l)) {
      const it: string[] = []
      while (i < L.length && /^\s*[-*]\s/.test(L[i])) { it.push(L[i].replace(/^\s*[-*]\s/, '')); i++ }
      if (it.every((t) => /^\[( |x)\]\s/.test(t))) {
        out += '<ul class="ged-tasks">' + it.map((t) => {
          const c = t.match(/^\[( |x)\]\s(.*)/)!
          return `<li><span class="ged-chk${c[1] === 'x' ? ' on' : ''}" data-chk="1" contenteditable="false"></span><span>${inl(c[2])}</span></li>`
        }).join('') + '</ul>'
      } else out += '<ul>' + it.map((t) => `<li>${inl(t)}</li>`).join('') + '</ul>'
      continue
    }
    if (/^\d+\.\s/.test(l)) {
      const it: string[] = []
      while (i < L.length && /^\d+\.\s/.test(L[i])) { it.push(L[i].replace(/^\d+\.\s/, '')); i++ }
      out += '<ol>' + it.map((t) => `<li>${inl(t)}</li>`).join('') + '</ol>'
      continue
    }
    const p: string[] = []
    while (i < L.length && L[i].trim() && (p.length === 0 || !isBlock(L[i]))) { p.push(L[i]); i++ }
    out += `<p>${inl(p.join(' '))}</p>`
  }
  return out
}

export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length

// Export Markdown simple depuis le DOM de l'éditeur
export function html2md(root: HTMLElement): string {
  const walk = (n: Node): string => {
    if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? ''
    if (!(n instanceof HTMLElement)) return ''
    const kids = () => Array.from(n.childNodes).map(walk).join('')
    const tag = n.tagName.toLowerCase()
    if (n.classList.contains('ged-chip')) return `[[${(n.textContent ?? '').replace(/^→\s*/, '')}]]`
    if (n.classList.contains('ged-chk')) return n.classList.contains('on') ? '[x] ' : '[ ] '
    if (n.classList.contains('ged-img')) return '![image]()\n\n'
    switch (tag) {
      case 'h1': return `# ${kids()}\n\n`
      case 'h2': return `## ${kids()}\n\n`
      case 'h3': return `### ${kids()}\n\n`
      case 'p': case 'div': return kids() + '\n\n'
      case 'blockquote': return kids().trim().split('\n').map((x) => '> ' + x).join('\n') + '\n\n'
      case 'strong': case 'b': return `**${kids()}**`
      case 'em': case 'i': return `*${kids()}*`
      case 'code': return `\`${kids()}\``
      case 'a': return `[${kids()}](${n.getAttribute('href') ?? ''})`
      case 'br': return '\n'
      case 'hr': return '---\n\n'
      case 'ul': return Array.from(n.children).map((li) => '- ' + walk(li).trim()).join('\n') + '\n\n'
      case 'ol': return Array.from(n.children).map((li, k) => `${k + 1}. ` + walk(li).trim()).join('\n') + '\n\n'
      case 'li': return kids()
      case 'table': {
        const rows = Array.from(n.querySelectorAll('tr')).map((r) => '| ' + Array.from(r.children).map((c) => (c.textContent ?? '').trim()).join(' | ') + ' |')
        if (rows.length) rows.splice(1, 0, '|' + Array.from(n.querySelectorAll('tr')[0].children).map(() => '---|').join(''))
        return rows.join('\n') + '\n\n'
      }
      default: return kids()
    }
  }
  return walk(root).replace(/\n{3,}/g, '\n\n').trim() + '\n'
}
