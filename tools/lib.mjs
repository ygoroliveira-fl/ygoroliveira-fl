// Peças comuns dos cartões do perfil: moldura de terminal, chuva de caracteres e quadros animados.
export const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
export const C = {
  bg: '#0a0a0a', edge: '#2a2a2a', line: '#1c1c1c',
  head: '#a6a6a6', white: '#f5f5f5', body: '#d4d4d4', art: '#c8c8c8', dim: '#7a7a7a',
};

export const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const t = (x, y, s, { size = 13, fill = C.art, anchor, cls, style, weight } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"` +
  (anchor ? ` text-anchor="${anchor}"` : '') + (weight ? ` font-weight="${weight}"` : '') +
  (cls ? ` class="${cls}"` : '') + (style ? ` style="${style}"` : '') + `>${esc(s)}</text>`;

// Linhas de arte ASCII, uma <text> por linha.
export const art = (x, y, lines, { size = 13, fill = C.art, gap = 15.5 } = {}) =>
  lines.map((l, i) => (l.trim() ? t(x, +(y + i * gap).toFixed(1), l, { size, fill }) : '')).join('');

// Quadros que se alternam: cada item do array vira um <g> visível por 1/n do período.
export function frames(name, period, items) {
  const n = items.length;
  const css = `.${name}{opacity:0;animation:${name}k ${period}s steps(1,end) infinite}` +
    `@keyframes ${name}k{0%{opacity:1}${(100 / n).toFixed(4)}%,100%{opacity:0}}`;
  const body = items.map((g, i) =>
    `<g class="${name}" style="animation-delay:${(i * period / n).toFixed(3)}s">${g}</g>`).join('');
  return { css, body };
}

// Colunas de caracteres caindo ao fundo (tipo "matrix"), discretas.
export function rain(w, h, { cols = 22, seed = 3, opacity = 0.22, chars = '0123456789.,;:%$#=+' } = {}) {
  const r = rng(seed);
  const css = `.rn{animation:rn linear infinite}@keyframes rn{from{transform:translateY(0)}to{transform:translateY(${h + 260}px)}}`;
  let body = `<g clip-path="url(#fc)" opacity="${opacity}">`;
  for (let i = 0; i < cols; i++) {
    const x = Math.round(14 + r() * (w - 28));
    const len = 8 + Math.floor(r() * 9);
    const dur = (8 + r() * 8).toFixed(1);
    const delay = (-r() * 12).toFixed(1);
    let spans = '';
    for (let k = 0; k < len; k++) {
      const ch = chars[Math.floor(r() * chars.length)];
      spans += `<tspan x="${x}" dy="14" fill-opacity="${((k + 1) / len).toFixed(2)}">${esc(ch)}</tspan>`;
    }
    body += `<text class="rn" font-size="11" fill="${C.white}" y="${-len * 14 - 20}" style="animation-duration:${dur}s;animation-delay:${delay}s">${spans}</text>`;
  }
  return { css, body: body + '</g>' };
}

// Moldura padrão: janela escura com cabeçalho estilo terminal.
export function frame({ w = 880, h, title, left, right = '', css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t" xml:space="preserve">
<title id="t">${esc(title)}</title>
<style>text{font-family:${MONO};white-space:pre}${css}</style>
<defs><pattern id="sl" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="1" fill="#fff" fill-opacity=".02"/></pattern><clipPath id="fc"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8"/></clipPath></defs>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="8" fill="${C.bg}" stroke="${C.edge}"/>
${t(24, 29, left, { size: 14, fill: C.head })}<path d="M1 46H${w - 1}" stroke="${C.line}"/>${right}
${body}
<rect width="${w}" height="${h}" rx="8" fill="url(#sl)" pointer-events="none"/>
</svg>
`;
}

export const arrow = (x, y, color = C.head) =>
  `<path d="M${x} ${y}L${x + 8} ${y - 8}M${x + 2} ${y - 8}H${x + 8}V${y - 2}" fill="none" stroke="${color}" stroke-width="1.5"/>`;
