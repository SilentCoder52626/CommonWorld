// Minimal syntax colouring for the short, fixed snippets in the hero (not a general-purpose highlighter).

const KEYWORDS = {
  cs: new Set(['public', 'class', 'async', 'await', 'int', 'is', 'return', 'new', 'var', 'private', 'readonly']),
  sql: new Set(['SELECT', 'FROM', 'JOIN', 'ON', 'WHERE', 'ORDER', 'BY', 'DESC', 'AND', 'AS']),
  json: new Set(['true', 'false', 'null'])
}

const TOKEN = /(\/\/.*$|--.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/gm

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const span = (cls, text) => `<span class="tk-${cls}">${escape(text)}</span>`

export function highlight(code, lang) {
  let out = ''
  for (const m of code.matchAll(TOKEN)) {
    const [text, comment, str, num, word] = m
    if (comment) out += span('com', text)
    else if (str) {
      const isKey = lang === 'json' && /^\s*:/.test(code.slice(m.index + text.length))
      out += span(isKey ? 'key' : 'str', text)
    } else if (num) out += span('num', text)
    else if (word && KEYWORDS[lang]?.has(word)) out += span('kw', text)
    else if (word && lang === 'cs' && /^[A-Z]/.test(word)) out += span('ty', text)
    else out += escape(text)
  }
  return out
}
