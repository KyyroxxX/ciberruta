import { esc } from './util.js';

export function stripFrontmatter(t) { return t.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ''); }

function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `<em>${b || a}</em>`);
  s = s.replace(/\[([^\]]+)\]\((#\/[a-z0-9\/_-]*)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
  return s;
}

export function md(src) {
  src = stripFrontmatter(String(src || '')).replace(/\r/g, '');
  const lines = src.split('\n'); const out = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const lang = l.slice(3).trim().toLowerCase(), buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      /* ```flow: cada línea "A -> B -> C" se dibuja como un esquema de cajas y flechas */
      if (lang === 'flow') { out.push(`<div class="flow">${buf.filter(x => x.trim()).map(r => `<div>${r.split(/\s*(?:->|→)\s*/).map(n => `<span>${inline(n.trim())}</span>`).join('<i>→</i>')}</div>`).join('')}</div>`); continue; }
      out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue;
    }
    const h = l.match(/^(#{1,4})\s+(.*)$/);
    if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\|.*\|\s*$/.test(l) && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1] || '')) {
      const head = l.split('|').slice(1, -1).map(s => s.trim()); i += 2; const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i].split('|').slice(1, -1).map(s => s.trim())); i++; }
      out.push(`<table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`); continue;
    }
    if (/^>/.test(l)) {
      const buf = []; while (i < lines.length && /^>/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      let cls = ''; const m = buf[0] && buf[0].match(/^\[!(\w+)\]\s*(.*)$/);
      if (m) { cls = m[1].toLowerCase(); buf[0] = `**${m[2] || m[1]}**`; }
      out.push(`<blockquote class="${esc(cls)}">${buf.map(inline).join('<br>')}</blockquote>`); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l); const items = []; let task = false;
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let t = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '');
        const tk = t.match(/^\[( |x|X)\]\s+(.*)$/);
        if (tk) { task = true; t = `${tk[1] === ' ' ? '☐' : '☑'} ${tk[2]}`; }
        items.push(`<li>${inline(t)}</li>`); i++;
      }
      out.push(`<${ordered ? 'ol' : 'ul'}${task ? ' class="tasks"' : ''}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
    }
    if (!l.trim()) { i++; continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(```|#{1,4}\s|>|\s*([-*]|\d+\.)\s|\|.*\|\s*$|---+\s*$)/.test(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${buf.map(inline).join('<br>')}</p>`);
  }
  return `<div class="md">${out.join('\n')}</div>`;
}

export function fillTemplate(text, title = '') {
  const d = new Date(); const p = n => String(n).padStart(2, '0');
  return stripFrontmatter(text)
    .replace(/\{\{date:[^}]*\}\}/g, `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`)
    .replace(/\{\{time:[^}]*\}\}/g, `${p(d.getHours())}:${p(d.getMinutes())}`)
    .replace(/\{\{title\}\}/g, title)
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => b || a);
}
