// Gera as imagens do README (perfil minimalista em pixel): node tools/build.mjs
// Cada imagem sai em duas versões, escura e clara, e o README escolhe pelo tema do GitHub.
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'src', 'px');
const README = join(HERE, '..', 'README.md');
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.svg')) unlinkSync(join(OUT, f));

const ASSETS = JSON.parse(readFileSync(join(HERE, 'pixel-assets.json'), 'utf8'));
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const EMAIL = 'jonygorodb@gmail.com';

// Paletas no padrão do GitHub (escuro e claro), com as cores de destaque do próprio GitHub.
const THEMES = {
  dark: {
    fg: '#e6edf3', mid: '#9198a1', dim: '#656c76', faint: '#262c36', card: '#151b23', line: '#30363d', ink: '#0d1117',
    green: '#3fb950', blue: '#58a6ff', yellow: '#e3b341', pink: '#f778ba', purple: '#bc8cff', orange: '#f0883e',
  },
  light: {
    fg: '#1f2328', mid: '#59636e', dim: '#818b98', faint: '#d1d9e0', card: '#f6f8fa', line: '#d1d9e0', ink: '#1f2328',
    green: '#1a7f37', blue: '#0969da', yellow: '#bf8700', pink: '#bf3989', purple: '#8250df', orange: '#bc4c00',
  },
};
for (const t of Object.values(THEMES)) t.accent = t.green;
const LOGOS = join(HERE, '..', 'src', 'logos');
const png64 = (f) => `data:image/png;base64,${readFileSync(join(LOGOS, f)).toString('base64')}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ------------------------------------------------------------ fonte 5x8 */
const G = {
  a: '00000 00000 01110 00001 01111 10001 01111 00000', b: '10000 10000 11110 10001 10001 10001 11110 00000',
  c: '00000 00000 01110 10000 10000 10001 01110 00000', d: '00001 00001 01111 10001 10001 10001 01111 00000',
  e: '00000 00000 01110 10001 11111 10000 01110 00000', f: '00110 01000 11110 01000 01000 01000 01000 00000',
  g: '00000 00000 01111 10001 10001 01111 00001 01110', h: '10000 10000 11110 10001 10001 10001 10001 00000',
  i: '00100 00000 01100 00100 00100 00100 01110 00000', j: '00010 00000 00110 00010 00010 00010 10010 01100',
  k: '10000 10000 10010 10100 11000 10100 10010 00000', l: '01100 00100 00100 00100 00100 00100 01110 00000',
  m: '00000 00000 11010 10101 10101 10101 10101 00000', n: '00000 00000 11110 10001 10001 10001 10001 00000',
  o: '00000 00000 01110 10001 10001 10001 01110 00000', p: '00000 00000 11110 10001 10001 11110 10000 10000',
  q: '00000 00000 01111 10001 10001 01111 00001 00001', r: '00000 00000 10110 11001 10000 10000 10000 00000',
  s: '00000 00000 01111 10000 01110 00001 11110 00000', t: '01000 01000 11110 01000 01000 01001 00110 00000',
  u: '00000 00000 10001 10001 10001 10011 01101 00000', v: '00000 00000 10001 10001 10001 01010 00100 00000',
  w: '00000 00000 10001 10101 10101 10101 01010 00000', x: '00000 00000 10001 01010 00100 01010 10001 00000',
  y: '00000 00000 10001 10001 10001 01111 00001 01110', z: '00000 00000 11111 00010 00100 01000 11111 00000',
  0: '01110 10001 10011 10101 11001 10001 01110 00000', 1: '00100 01100 00100 00100 00100 00100 01110 00000',
  2: '01110 10001 00001 00010 00100 01000 11111 00000', 3: '11110 00001 00001 01110 00001 00001 11110 00000',
  4: '00010 00110 01010 10010 11111 00010 00010 00000', 5: '11111 10000 11110 00001 00001 10001 01110 00000',
  6: '00110 01000 10000 11110 10001 10001 01110 00000', 7: '11111 00001 00010 00100 01000 01000 01000 00000',
  8: '01110 10001 10001 01110 10001 10001 01110 00000', 9: '01110 10001 10001 01111 00001 00010 01100 00000',
  '.': '00000 00000 00000 00000 00000 01100 01100 00000', '·': '00000 00000 00000 00100 00000 00000 00000 00000',
  '-': '00000 00000 00000 01110 00000 00000 00000 00000', ':': '00000 00000 01100 00000 00000 01100 00000 00000',
  '/': '00001 00010 00010 00100 01000 01000 10000 00000', '?': '01110 10001 00001 00110 00100 00000 00100 00000',
  '~': '00000 00000 00000 01000 10101 00010 00000 00000', '>': '01000 00100 00010 00001 00010 00100 01000 00000',
  '@': '01110 10001 10111 10101 10111 10000 01110 00000', '↗': '00000 01111 00011 00101 01001 10000 00000 00000',
  ' ': '000 000 000 000 000 000 000 000',
};
// fonte proporcional: corta as colunas vazias de cada letra (o espaço fica com 3 colunas)
const glyph = (ch) => {
  const rows = (G[ch] ?? G[ch.toLowerCase()] ?? G['?']).split(' ');
  if (ch === ' ') return rows;
  let a = 9, b = -1;
  rows.forEach((r) => [...r].forEach((v, i) => { if (v === '1') { a = Math.min(a, i); b = Math.max(b, i); } }));
  return rows.map((r) => r.slice(a, b + 1));
};
const pxWidth = (s, p) => [...s].reduce((w, ch) => w + (glyph(ch)[0].length + 1) * p, -p);

// Texto em pixels: cada sequência horizontal de pixels vira um único <rect>.
function pxText(s, x, y, p, fill, extra = '') {
  let d = '', cx = x;
  for (const ch of s) {
    const rows = glyph(ch);
    rows.forEach((row, ry) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== '1') continue;
        let e = c; while (row[e + 1] === '1') e++;
        d += `M${+(cx + c * p).toFixed(2)} ${+(y + ry * p).toFixed(2)}h${+((e - c + 1) * p).toFixed(2)}v${p}h-${+((e - c + 1) * p).toFixed(2)}z`;
        c = e;
      }
    });
    cx += (rows[0].length + 1) * p;
  }
  return `<path d="${d}" fill="${fill}"${extra}/>`;
}
// Grade de pixels genérica (strings de '0'/'1' ou tons '0'..'3').
function pxGrid(rows, x, y, p, colorOf) {
  let out = '';
  rows.forEach((row, ry) => {
    for (let c = 0; c < row.length; c++) {
      const col = colorOf(row[c]); if (!col) continue;
      let e = c; while (row[e + 1] === row[c]) e++;
      out += `<rect x="${+(x + c * p).toFixed(2)}" y="${+(y + ry * p).toFixed(2)}" width="${+((e - c + 1) * p).toFixed(2)}" height="${p}" fill="${col}"/>`;
      c = e;
    }
  });
  return out;
}
const mono = (x, y, s, size, fill, anchor) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
// linha pontilhada em pixels (separador)
const dots = (x1, x2, y, th) => `<path d="M${x1} ${y}H${x2}" stroke="${th.faint}" stroke-width="2" stroke-dasharray="2 4"/>`;

const svg = (w, h, title, body, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t" shape-rendering="crispEdges">
<title id="t">${esc(title)}</title>
<style>text{font-family:${MONO}}.bk{animation:bk 1.1s steps(1,end) infinite}@keyframes bk{50%{opacity:0}}${css}</style>
${body}
</svg>
`;

/* --------------------------------------------------------------- saída */
const files = {};
function save(name, make) {
  for (const mode of ['dark', 'light']) {
    const content = make(THEMES[mode]);
    const file = `${name}-${mode}-${createHash('sha1').update(content).digest('hex').slice(0, 8)}.svg`;
    writeFileSync(join(OUT, file), content, 'utf8');
    files[`${name}-${mode}`] = file;
    console.log(file.padEnd(34), (content.length / 1024).toFixed(1), 'KB');
  }
}
const W = 880;

/* ---------------------------------------------------------------- topo */
save('hero', (th) => {
  const P = 11, NX = 0;
  const name = `<g class="in">${pxText('ygor', NX + 5, 13, P, th.purple)}${pxText('ygor', NX, 8, P, th.fg)}</g>`;
  const cur = `<rect class="bk" x="${NX + pxWidth('ygor', P) + P * 2}" y="${8 + 5 * P}" width="${P * 3}" height="${P * 2}" fill="${th.green}"/>`;
  const sub = pxText('>', NX + 2, 122, 3, th.green) + pxText('analista de dados', NX + 22, 122, 3, th.mid);
  // gráfico de barras em pixels, à direita, nas cores do tema
  const bars = [2, 4, 3, 6, 5, 8, 7, 10];
  const cols = [th.blue, th.blue, th.purple, th.purple, th.pink, th.orange, th.yellow, th.green];
  let chart = '';
  bars.forEach((v, i) => {
    for (let k = 0; k < v; k++) {
      chart += `<rect class="bar" x="${700 + i * 22}" y="${130 - k * 12}" width="16" height="10" fill="${cols[i]}"${k === v - 1 ? '' : ' fill-opacity=".45"'} style="animation-delay:${(i * 0.08 + k * 0.03).toFixed(2)}s"/>`;
    }
  });
  chart += `<rect x="696" y="144" width="180" height="2" fill="${th.line}"/>`;
  const tag = (s, c) => `<tspan fill="${c}">${esc(s)}</tspan>`;
  const sep = `<tspan fill="${th.dim}">  ·  </tspan>`;
  const body = name + cur + sub + chart +
    mono(0, 206, 'Transformo dados em decisão: consulta, tratamento, modelagem e painel.', 17, th.fg) +
    mono(0, 234, 'Do banco de dados ao dashboard que alguém usa todo dia.', 17, th.mid) +
    `<text x="0" y="272" font-size="14" fill="${th.dim}">salvador, ba${sep}${tag('sql', th.blue)}${sep}${tag('power bi', th.yellow)}${sep}${tag('excel', th.green)}${sep}${tag('python', th.purple)}</text>`;
  return svg(W, 284, 'ygor · analista de dados. Transformo dados em decisão: consulta, tratamento, modelagem e painel. Salvador, BA. SQL, Power BI, Excel, Python.',
    body, '.in{animation:in .6s steps(6,end) both}@keyframes in{from{opacity:0}}.bar{animation:in .4s steps(2,end) both}');
});

/* --------------------------------------------------------------- links */
// Botões pequenos em pixel: ícone + rótulo + seta, com "sombra" de botão embaixo.
const LICONS = {
  email: ['#######', '##...##', '#.#.#.#', '#..#..#', '#.....#', '#######'],
  linkedin: ['#######', '#.#####', '#######', '#.#..##', '#.#.#.#', '#.#.#.#', '#######'],
  instagram: ['.#####.', '#....##', '#.###.#', '#.#.#.#', '#.###.#', '#.....#', '.#####.'],
};
for (const [key, label, c] of [['email', 'email', 'yellow'], ['linkedin', 'linkedin', 'blue'], ['instagram', 'instagram', 'pink']]) {
  save(`link-${key}`, (th) => {
    const p = 2, w = pxWidth(label, p), ic = LICONS[key];
    const lx = 32, ax = lx + w + 8, bw = ax + 10 + 12;
    return svg(bw + 4, 36, label,
      `<rect x="4" y="5" width="${bw - 2}" height="29" fill="${th[c]}" fill-opacity=".45"/>` +
      `<rect x="1" y="1" width="${bw - 2}" height="29" fill="${th.card}" stroke="${th[c]}" stroke-width="2"/>` +
      pxGrid(ic, 11, 16 - ic.length, 2, (v) => (v === '#' ? th[c] : null)) +
      pxText(label, lx, 8, p, th.fg) + pxText('↗', ax, 8, p, th[c]));
  });
}


/* ------------------------------------------------------------- seções */
const section = (key, label, c) => save(`sec-${key}`, (th) => {
  const p = 3, w = pxWidth(label, p);
  return svg(W, 44, label,
    `<rect x="0" y="15" width="12" height="12" fill="${th[c]}"/><rect x="3" y="18" width="6" height="6" fill="${th.ink}" fill-opacity=".35"/>` +
    pxText(label, 22, 12, p, th.fg) + dots(w + 40, W, 24, th));
});
section('projetos', 'projetos', 'purple');
section('stack', 'stack', 'blue');
section('ouvindo', 'ouvindo agora', 'orange');

/* ------------------------------------------------------------ projetos */
const PCOL = {
  dentalflow: { dark: '#39c5bb', light: '#0c6e76' },
  kakaw: { dark: '#f4a3c0', light: '#b03a69' },
  flowbot: { dark: '#ffb23e', light: '#9a5b00' },
};
const PROJECTS = [
  ['dentalflow', '01', 'dentalflow.exe', 'Gestão de consultório odontológico no Windows, offline.', 'java · spring boot · react · tauri · sqlite', '@dentalflow.tech', 'px-dentalflow.png'],
  ['kakaw', '02', 'kakaw sweetlab', 'Painéis de vendas, custos, margem e estoque de uma confeitaria.', 'power bi · sql · postgresql · excel', 'repo', 'px-kakaw.png'],
  ['flowbot', '03', 'flowbot', 'Bot de música para Discord: fila, playlists e painel com botões.', 'typescript · discord.js · postgresql', 'repo', 'px-flowbot.png'],
];
for (const [key, n, name, desc, tags, where, logo] of PROJECTS) {
  const img = png64(logo);
  save(`proj-${key}`, (th) => {
    const c = PCOL[key][th === THEMES.dark ? 'dark' : 'light'];
    return svg(W, 124, `${name} — ${desc} ${tags}`,
      `<rect x="1" y="1" width="${W - 2}" height="112" fill="${th.card}" stroke="${th.line}" stroke-width="2"/>` +
      `<rect x="1" y="1" width="6" height="112" fill="${c}"/>` +
      `<rect x="25" y="19" width="76" height="76" fill="${th.ink}" fill-opacity=".06" stroke="${th.line}" stroke-width="2"/>` +
      `<image href="${img}" x="27" y="21" width="72" height="72" image-rendering="pixelated" style="image-rendering:pixelated"/>` +
      pxText(n, 124, 26, 3, c) +
      pxText(name, 166, 22, 4, th.fg) +
      mono(124, 80, desc, 16, th.mid) +
      mono(124, 100, tags, 13, c) +
      mono(W - 40, 38, where, 13, th.dim, 'end') + pxText('↗', W - 30, 26, 3, c));
  });
}

/* --------------------------------------------------------------- stack */
const ICONS = {
  sql: ['..########..', '.#........#.', '.##########.', '.#........#.', '.#........#.', '.##########.', '.#........#.', '.#........#.', '..########..'],
  'power bi': ['.........##.', '.........##.', '.....##..##.', '.....##..##.', '.##..##..##.', '.##..##..##.', '.##..##..##.', '............', '############'],
  excel: ['############', '#..#...#...#', '############', '#..#...#...#', '############', '#..#...#...#', '############'],
  python: ['...#####....', '...#.####...', '...######...', '........#...', '.########.##', '#########.##', '##.#########', '##.########.', '...#........', '...######...', '...####.#...', '....#####...'],
  n8n: ['.........###', '.........###', '........####', '........#...', '###.###.#...', '#########...', '###.###.#...', '........#...', '........####', '.........###', '.........###'],
  'power automate': ['##....##....', '.##....##...', '..##....##..', '...##....##.', '..##....##..', '.##....##...', '##....##....'],
};
// cor de cada pixel, pelas cores das marcas (letra -> cor)
const ICOL = {
  sql: { key: (r) => (r === 0 || r === 2 || r === 5 || r === 8 ? 'a' : 'b'), dark: { a: '#6ea8ff', b: '#4b7bd8' }, light: { a: '#0969da', b: '#0550ae' } },
  'power bi': { key: (r, c) => (r === 8 ? 'd' : c < 4 ? 'a' : c < 8 ? 'b' : 'c'), dark: { a: '#f9e27a', b: '#f2c811', c: '#e8a317', d: '#656c76' }, light: { a: '#e0b400', b: '#c99700', c: '#a86f00', d: '#818b98' } },
  excel: { key: (r) => (r === 0 ? 'a' : 'b'), dark: { a: '#21a366', b: '#33c481' }, light: { a: '#107c41', b: '#1a7f37' } },
  python: { key: (r, c) => (r < 5 || (r < 7 && c < 2) ? 'a' : 'b'), dark: { a: '#4b8bbe', b: '#ffd43b' }, light: { a: '#3776ab', b: '#d4a500' } },
  n8n: { key: () => 'a', dark: { a: '#ff6d8d' }, light: { a: '#ea4b71' } },
  'power automate': { key: (r, c, run) => (run === 0 ? 'a' : 'b'), dark: { a: '#4c8dff', b: '#9cc2ff' }, light: { a: '#0066ff', b: '#5c9dff' } },
};
save('stack', (th) => {
  const mode = th === THEMES.dark ? 'dark' : 'light';
  const names = Object.keys(ICONS), step = W / names.length, p = 4;
  let body = '';
  names.forEach((nm, i) => {
    const ic = ICOL[nm];
    const rows = ICONS[nm].map((row, r) => {
      let run = -1, prev = '.';
      return [...row].map((ch, c) => { if (ch === '#' && prev !== '#') run++; prev = ch; return ch === '#' ? ic.key(r, c, run) : '.'; }).join('');
    });
    const cx = step * i + step / 2, x = cx - 24, y = 14 + (12 - rows.length) * p / 2;
    body += `<rect x="${(cx - 38).toFixed(1)}" y="1" width="76" height="76" fill="${th.card}" stroke="${th.line}" stroke-width="2"/>` +
      `<g class="ic" style="animation-delay:${(i * 0.4).toFixed(1)}s">${pxGrid(rows, x, y, p, (v) => ic[mode][v] ?? null)}</g>` +
      mono(cx.toFixed(1), 100, nm, 13, th.mid, 'middle');
  });
  return svg(W, 108, 'Stack: SQL, Power BI, Excel, Python, n8n, Power Automate', body,
    '.ic{animation:ic 4s steps(1,end) infinite}@keyframes ic{0%,90%{transform:none}92%{transform:translateY(-4px)}}');
});

/* ------------------------------------------------------- ouvindo agora */
save('ouvindo', (th) => {
  const p = 3, X = 124;
  const cover = `<rect x="1" y="1" width="102" height="102" fill="${th.line}"/>` +
    pxGrid(ASSETS.cover2, 4, 4, p, (v) => (v === '1' ? '#1b1f24' : '#f0883e'));
  const prog = `<rect x="${X}" y="82" width="540" height="6" fill="${th.faint}"/>` +
    `<rect x="${X}" y="82" width="320" height="6" fill="${th.green}"/>` +
    `<rect x="${X + 316}" y="79" width="12" height="12" fill="${th.fg}"/>` +
    mono(X + 556, 90, '1:48 / 3:02', 12, th.dim);
  const eqc = [th.green, th.yellow, th.pink, th.blue];
  let eq = '';
  for (let i = 0; i < 4; i++) eq += `<rect class="eq" x="${W - 60 + i * 12}" y="40" width="8" height="48" fill="${eqc[i]}" style="animation-delay:-${(i * 0.23).toFixed(2)}s"/>`;
  return svg(W, 106, 'Ouvindo agora: BACKSTAGE — Matuê, álbum XTRANHO (2025). Ouvir no Spotify',
    cover + pxText('backstage', X, 10, 4, th.fg) +
    `<text x="${X}" y="62" font-size="14" fill="${th.mid}">Matuê · XTRANHO (2025)<tspan fill="${th.dim}">  ·  </tspan><tspan fill="${th.green}">ouvir no spotify ↗</tspan></text>` +
    prog + eq,
    `.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq 1.2s steps(4,end) infinite alternate}@keyframes eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}`);
});

/* ------------------------------------------------------------- contato */
// Símbolo de banco de dados (cilindro) em pixel: tampa clara, corpo e faixas escuras.
const DB = ['...aaaaaa...', '.aaaaaaaaaa.', 'aaaaaaaaaaaa', 'bbaaaaaaaabb', 'bbbbbbbbbbbb', 'cbbbbbbbbbbc', 'ccbbbbbbbbcc', 'bccccccccccb', 'bbbbbbbbbbbb', 'cbbbbbbbbbbc', 'ccbbbbbbbbcc', '.cccccccccc.', '...cccccc...'];
const DBC = { dark: { a: '#a5d0ff', b: '#58a6ff', c: '#1f6feb' }, light: { a: '#54aeff', b: '#0969da', c: '#0550ae' } };
save('contato', (th) => {
  const label = 'bora conversar?', p = 4, X = 96, w = pxWidth(label, p);
  const pal = DBC[th === THEMES.dark ? 'dark' : 'light'];
  const db = `<rect x="0" y="14" width="76" height="80" fill="${th.blue}" fill-opacity=".12"/>` +
    pxGrid(DB, 8, 22, 5, (v) => pal[v] ?? null);
  return svg(W, 100, `bora conversar? ${EMAIL}`,
    dots(0, W, 2, th) + db + pxText(label, X, 24, p, th.fg) +
    `<rect class="bk" x="${X + w + 10}" y="${24 + 5 * p}" width="${p * 3}" height="${p * 2}" fill="${th.green}"/>` +
    `<text x="${X}" y="84" font-size="15" fill="${th.mid}"><tspan fill="${th.blue}">${esc(EMAIL)}</tspan>  ·  vaga, projeto ou dados pra analisar</text>`);
});

/* -------------------------------------------------------------- README */
const pic = (name, alt, width, href) => {
  const img = `<picture><source media="(prefers-color-scheme: light)" srcset="./src/px/${files[`${name}-light`]}"><img src="./src/px/${files[`${name}-dark`]}" alt="${esc(alt)}"${width === 'auto' ? '' : ` width="${width}"`}></picture>`;
  return href ? `<a href="${href}">${img}</a>` : img;
};
const md = `${pic('hero', 'ygor · analista de dados. Transformo dados em decisão: consulta, tratamento, modelagem e painel.', '100%')}

${pic('link-email', 'email', 'auto', `mailto:${EMAIL}`)}&nbsp;${pic('link-linkedin', 'linkedin', 'auto', 'https://www.linkedin.com/in/ygoroliveiraflow/')}&nbsp;${pic('link-instagram', 'instagram', 'auto', 'https://www.instagram.com/ygorolivr/')}

<br>

${pic('sec-projetos', 'projetos', '100%')}

${pic('proj-dentalflow', 'DentalFlow.exe — gestão de consultório odontológico no Windows, offline', '100%', 'https://www.instagram.com/dentalflow.tech/')}
${pic('proj-kakaw', 'Kakaw Sweetlab — painéis de Power BI de uma confeitaria', '100%', 'https://github.com/ygoroliveira-fl/kakaw-sweetlab')}
${pic('proj-flowbot', 'FLOWBOT — bot de música para Discord', '100%', 'https://github.com/ygoroliveira-fl/FLOWBOT-')}

<br>

${pic('sec-stack', 'stack', '100%')}

${pic('stack', 'SQL, Power BI, Excel, Python, n8n, Power Automate', '100%')}

<br>

${pic('sec-ouvindo', 'ouvindo agora', '100%')}

${pic('ouvindo', 'BACKSTAGE — Matuê, álbum XTRANHO (2025)', '100%', 'https://open.spotify.com/search/Matu%C3%AA%20BACKSTAGE')}

<br>

${pic('contato', `bora conversar? ${EMAIL}`, '100%', `mailto:${EMAIL}`)}
`;
writeFileSync(README, md, 'utf8');
console.log('README.md atualizado');
