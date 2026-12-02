// Gera os cartões SVG do README: node tools/build.mjs
// (o gráfico de contribuições é gerado à parte, em .github/scripts/contributions.mjs)
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, esc, t, art, frames, rain, frame, arrow, rng } from './lib.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'ascii');
mkdirSync(OUT, { recursive: true });
// Cada cartão é salvo com um pedaço do hash no nome (ex.: hero-1a2b3c4d.svg). Assim, quando muda,
// o endereço muda e nenhum navegador ou cache do GitHub mostra a versão antiga.
const README = join(OUT, '..', '..', 'README.md');
for (const f of readdirSync(OUT)) if (/-[0-9a-f]{8}.svg$/.test(f)) unlinkSync(join(OUT, f));
const saved = {};
const save = (name, svg) => {
  const base = name.replace(/.svg$/, '');
  const file = `${base}-${createHash('sha1').update(svg).digest('hex').slice(0, 8)}.svg`;
  writeFileSync(join(OUT, file), svg, 'utf8');
  saved[base] = file;
  console.log(`${file}  ${(svg.length / 1024).toFixed(1)} KB`);
};
process.on('beforeExit', () => {
  if (!Object.keys(saved).length) return;
  let md = readFileSync(README, 'utf8');
  for (const [base, file] of Object.entries(saved)) {
    md = md.replace(new RegExp(`\\./src/ascii/${base}(-[0-9a-f]{8})?\\.svg(\\?v=\\d+)?`, 'g'), `./src/ascii/${file}`);
  }
  writeFileSync(README, md, 'utf8');
  Object.keys(saved).forEach((k) => delete saved[k]);
});

const EMAIL = 'jonygorodb@gmail.com';
const GITHUB = 'github.com/ygoroliveira-fl';
const ICONS = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'icons.json'), 'utf8')).icons;
// logo monocromática (Simple Icons, 24x24) posicionada em x,y
const logo = (name, x, y, size, color = C.white) =>
  `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" style="color:${color}">${ICONS[name]}</svg>`;

/* ---------------------------------------------------------------- hero */
{
  const W = 880, H = 560;
  const r = rain(W, H, { cols: 26, seed: 11 });

  // "ygor" em blocos 5x8
  const glyphs = {
    y: ['10001', '10001', '10001', '10001', '01111', '00001', '00001', '11110'],
    g: ['01111', '10001', '10001', '10001', '01111', '00001', '00001', '11110'],
    o: ['01110', '10001', '10001', '10001', '10001', '01110', '00000', '00000'],
    r: ['10110', '11001', '10000', '10000', '10000', '10000', '00000', '00000'],
  };
  const P = 14, S = 16;
  let letters = '';
  [...'ygor'].forEach((ch, li) => {
    const x0 = 48 + li * (5 * S + 18);
    glyphs[ch].forEach((row, ri) => {
      [...row].forEach((on, ci) => {
        if (on !== '1') return;
        const x = x0 + ci * S, y = 70 + ri * S;
        letters += `<rect x="${x + 3}" y="${y + 3}" width="${P}" height="${P}" fill="#3a3a3a"/>` +
          `<rect x="${x}" y="${y}" width="${P}" height="${P}" fill="#ececec"/>` +
          `<path d="M${x + 3} ${y + P / 2}H${x + P - 3}" stroke="#bdbdbd" stroke-width="1"/>`;
      });
    });
  });
  letters = `<g class="ln">${letters}</g>`;

  // gráfico de barras em ASCII que respira
  const bars = [3, 5, 4, 7, 6, 9, 8];
  const bx = 560, base = 214, cw = 34;
  let chart = t(bx - 8, 82, 'vendas / mês', { size: 12, fill: C.dim });
  chart += `<path d="M${bx - 6} 92V${base + 4}H${bx + bars.length * cw + 10}" fill="none" stroke="#5a5a5a" stroke-dasharray="2 3"/>`;
  bars.forEach((v, i) => {
    let col = '';
    for (let k = 0; k < v; k++) col += t(bx + 8 + i * cw, base - k * 13, '▓▓', { size: 13, fill: k === v - 1 ? C.white : '#9a9a9a' });
    chart += `<g class="eq" style="animation-delay:${(-i * 0.37).toFixed(2)}s;animation-duration:${(2.4 + (i % 3) * 0.5).toFixed(1)}s">${col}</g>`;
  });
  chart += t(bx - 8, base + 30, 'Σ 12,4k   ▲ 18% vs mês anterior', { size: 12, fill: C.dim });

  const body = r.body + letters + chart +
    `<text x="48" y="262" font-size="22"><tspan fill="${C.dim}">&gt; </tspan><tspan fill="${C.white}">analista de dados</tspan></text>` +
    t(48, 312, 'transformo dados em decisão: consulta, tratamento, modelagem e painel.', { size: 16, fill: C.body }) +
    t(48, 338, 'do banco de dados ao dashboard no power bi, com automação no meio.', { size: 16, fill: C.body }) +
    t(48, 368, `${GITHUB} · in/jon-ygor-oliveira · @ygorolivr · ${EMAIL}`, { size: 13, fill: C.dim }) +
    `<path d="M48 392H832" stroke="#3a3a3a" stroke-dasharray="3 5"/>` +
    t(48, 426, '$ cat sobre.txt', { size: 14, fill: C.body }) +
    t(48, 456, 'Banco de dados e SQL para extrair e modelar; Power BI e Excel para analisar', { size: 15, fill: C.white }) +
    t(48, 480, 'e apresentar; Python para tratar e automatizar; n8n e Power Automate para fluxos.', { size: 15, fill: C.white }) +
    t(48, 504, 'Do dado bruto ao painel que alguém usa todo dia.', { size: 15, fill: C.white }) +
    t(48, 534, '$', { size: 14, fill: C.body }) + `<rect class="bk" x="64" y="521" width="9" height="16" fill="${C.white}"/>`;

  save('hero.svg', frame({
    h: H, left: '~/ygor',
    title: `ygor · analista de dados · transformo dados em decisão: consulta, tratamento, modelagem e painel. Banco de dados e SQL, Power BI, Excel, Python, n8n e Power Automate. ${EMAIL}`,
    right: `<circle class="bk" cx="656" cy="24" r="3.5" fill="${C.white}"/>` + t(856, 29, 'dados · bi · automação', { size: 14, fill: C.head, anchor: 'end' }),
    css: r.css +
      '.bk{animation:bk 1.1s steps(1,end) infinite}@keyframes bk{0%{opacity:1}50%,100%{opacity:0}}' +
      '.ln{animation:ln .8s ease both}@keyframes ln{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:none}}' +
      '.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq ease-in-out infinite alternate}@keyframes eq{from{transform:scaleY(.55)}to{transform:scaleY(1)}}',
    body,
  }));
}

/* -------------------------------------------------------------- botões */
const button = (name, label, icon) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="44" viewBox="0 0 156 44" role="img" aria-labelledby="t" xml:space="preserve">
<title id="t">${esc(label)}</title>
<style>text{font-family:ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace}</style>
<rect x=".5" y=".5" width="155" height="43" rx="8" fill="${C.bg}" stroke="${C.edge}"/>${icon}${t(46, 27.5, label, { size: 15, fill: C.white })}${arrow(130, 25, C.dim)}
</svg>
`;
  save(`btn-${name}.svg`, svg);
};
button('email', 'email',
  `<g fill="none" stroke="${C.white}" stroke-width="1.5"><rect x="16" y="14" width="19" height="15" rx="2"/><path d="M17 15.5l8.5 7 8.5-7"/></g>`);
button('github', 'github', logo('github', 16, 13, 18));
button('linkedin', 'linkedin', logo('linkedin', 16, 13, 18));
button('instagram', 'instagram', logo('instagram', 16, 13, 18));
button('spotify', 'spotify', logo('spotify', 16, 13, 18));

/* ------------------------------------------------------------ projetos */
function project({ file, n, slug, name, desc, tags, artBody, css = '', title, rightLabel = 'repo privado · abrir', extra = '' }) {
  const body = artBody +
    t(330, 92, name, { size: 28, fill: C.white }) +
    desc.map((l, i) => t(330, 126 + i * 26, l, { size: 17, fill: C.body })).join('') +
    t(330, 188, tags, { size: 15, fill: C.dim }) + extra;
  save(file, frame({
    h: 210, left: `[${n}] ~/${slug}`, title, css,
    right: t(834, 29, rightLabel, { size: 14, fill: C.head, anchor: 'end' }) + arrow(842, 28),
    body,
  }));
}

// caixas ASCII de 28 colunas
const BW = 26;
const boxTop = (label) => ['.' + '-'.repeat(BW) + '.', '|' + (' ' + label).padEnd(BW) + '|', '|' + '-'.repeat(BW) + '|'];
const boxEnd = ["'" + '-'.repeat(BW) + "'"];
const box = (s) => '|' + s.padEnd(BW).slice(0, BW) + '|';
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

// DentalFlow.exe: janela do instalador com barra de progresso
{
  const steps = [
    ['copiando arquivos', 2], ['copiando arquivos', 5], ['criando banco', 8], ['criando banco', 11],
    ['configurando', 14], ['configurando', 17], ['pronto!', 20], ['pronto!', 20],
  ];
  const f = frames('df', 4.8, steps.map(([label, k]) => art(40, 106.5, [
    box('  ' + label),
    box('  [' + '#'.repeat(k) + '.'.repeat(20 - k) + ']'),
    box(((Math.round(k * 5)) + '%').padStart(24)),
  ])));
  project({
    file: 'proj-dentalflow.svg', n: '01', slug: 'dentalflow', name: 'DentalFlow.exe',
    desc: ['Gestão de consultório odontológico no Windows:', 'agenda, prontuário, receitas e atestados, offline.'],
    tags: 'java · spring boot · react · tauri · sqlite',
    rightLabel: 'instagram · abrir',
    title: 'DentalFlow.exe · Instagram @dentalflow.tech · Software desktop para Windows de gestão de consultório odontológico: agenda, prontuário, receitas e atestados. Funciona sem internet. · java · spring boot · react · tauri · sqlite',
    extra: '<rect x="644.5" y="64.5" width="190" height="34" rx="17" fill="#141414" stroke="#3a3a3a"/>' +
      logo('instagram', 658, 72, 18) + t(684, 86, '@dentalflow.tech', { size: 14, fill: C.white }),
    artBody: art(40, 60, boxTop('DentalFlow-Setup.exe   _ x')) + f.body + art(40, 153, boxEnd),
    css: f.css,
  });
}

// Power BI da Kakaw Sweetlab: painel com KPIs e sparkline
{
  const spark = '._-=-=+=*+#*=+*#';
  const kpis = [['R$ 48,2k', '37%', '+12%'], ['R$ 51,9k', '38%', '+8%'], ['R$ 55,4k', '39%', '+7%'], ['R$ 53,1k', '36%', '-4%']];
  const f = frames('pb', 6, Array.from({ length: 8 }, (_, i) => {
    const [rec, mg, vs] = kpis[i % kpis.length];
    return art(40, 106.5, [
      box(' receita  ' + rec.padEnd(10) + vs),
      box(' margem   ' + mg),
      box(' ' + (spark + spark).slice(i, i + 20)),
    ]);
  }));
  project({
    file: 'proj-kakaw.svg', n: '02', slug: 'kakaw-sweetlab', name: 'Power BI · Kakaw',
    title: 'Power BI · Kakaw Sweetlab · Painéis de vendas, custos, margem e estoque de uma confeitaria de brownies artesanais. · power bi · sql · postgresql · excel',
    desc: ['Painéis de vendas, custos, margem e estoque', 'de uma confeitaria de brownies artesanais.'],
    tags: 'power bi · sql · postgresql · excel',
    artBody: art(40, 60, boxTop('kakaw · painel de vendas')) + f.body + art(40, 153, boxEnd),
    css: f.css,
  });
}

// FLOWBOT: conversa no Discord com o bot tocando música
{
  const f = frames('fb', 5.6, Array.from({ length: 8 }, (_, i) => art(40, 106.5, [
    box(' flowbot: > tocando agora'),
    box('   [' + '='.repeat(i + 1) + '>' + ' '.repeat(8 - i) + '] ' + mmss(6 + i * 17)),
    box('   |<   ||   >|    vol 80%'),
  ])));
  project({
    file: 'proj-flowbot.svg', n: '03', slug: 'flowbot', name: 'FLOWBOT',
    title: 'FLOWBOT · Bot de música para Discord: fila, playlists, painel com botões e sistema de DJ por servidor. · typescript · discord.js · postgresql · docker',
    desc: ['Bot de música para Discord: fila, playlists,', 'painel com botões e DJ por servidor.'],
    tags: 'typescript · discord.js · postgresql · docker',
    artBody: art(40, 60, [...boxTop('# música'), box(' você: /play backstage')].filter((_, i) => i !== 2)) + f.body + art(40, 153, boxEnd),
    css: f.css,
  });
}

/* --------------------------------------------------------------- stack */
{
  const items = [
    ['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['microsoftsqlserver', 'SQL Server'], ['powerbi', 'Power BI'],
    ['microsoftexcel', 'Excel'], ['powerautomate', 'Power Automate'], ['python', 'Python'], ['n8n', 'n8n'],
  ];
  const W = 880, H = 186, step = (W - 80) / items.length;
  let body = `<defs><linearGradient id="gl"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".045"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  items.forEach(([icon, label], i) => {
    const cx = 40 + step * i + step / 2;
    body += `<g class="ic" style="animation-delay:${(i * 0.22).toFixed(2)}s">${logo(icon, (cx - 20).toFixed(1), 76, 40)}</g>` +
      t(cx.toFixed(1), 150, label, { size: 13, fill: C.head, anchor: 'middle' });
  });
  body += `<g clip-path="url(#fc)"><rect class="gl" x="-160" y="47" width="120" height="${H - 48}" fill="url(#gl)"/></g>`;
  save('stack.svg', frame({
    w: W, h: H, left: '[04] $ ls ~/stack',
    title: 'Stack: ' + items.map(([, l]) => l).join(', '),
    right: t(856, 29, `${items.length} itens`, { size: 14, fill: C.head, anchor: 'end' }),
    css: '.ic{animation:ic 3.4s ease-in-out infinite}@keyframes ic{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}' +
      '.gl{animation:gl 6s ease-in-out infinite}@keyframes gl{0%{transform:translateX(0) skewX(-12deg)}60%,100%{transform:translateX(1140px) skewX(-12deg)}}',
    body,
  }));
}

/* ------------------------------------------------------- ouvindo agora */
{
  const W = 880, H = 200;
  const r = rng(5);
  let eq = '';
  for (let i = 0; i < 5; i++) {
    eq += `<rect class="eq" x="${816 + i * 7}" y="15" width="4" height="17" fill="${C.white}" style="animation-delay:${(-r()).toFixed(2)}s;animation-duration:${(0.6 + i * 0.13).toFixed(2)}s"/>`;
  }
  // CD girando com a capa do álbum (src/img/xtranho.jpg, embutida em base64)
  const cx = 90, cy = 122, R = 56;
  const cover = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'img', 'xtranho.jpg')).toString('base64');
  let disc = `<defs><clipPath id="cd"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>` +
    `<radialGradient id="cdh"><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></radialGradient>` +
    `<linearGradient id="cds" x2="1" y2="1"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
  disc += `<g class="sp"><image href="data:image/jpeg;base64,${cover}" x="${cx - R}" y="${cy - R}" width="${2 * R}" height="${2 * R}" clip-path="url(#cd)" preserveAspectRatio="xMidYMid slice"/>`;
  for (const rad of [50, 44, 38]) disc += `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="#000" stroke-opacity=".12"/>`;
  disc += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#cdh)"/></g>`;
  // brilho fixo e furo central (não giram)
  disc += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#cds)" clip-path="url(#cd)"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${R - .5}" fill="none" stroke="#3a3a3a"/>` +
    `<circle cx="${cx}" cy="${cy}" r="9" fill="#bdbdbd" fill-opacity=".3" stroke="#5a5a5a"/>` +
    `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${C.bg}" stroke="#5a5a5a"/>`;

  const total = 139; // 2:19
  const body = disc +
    t(180, 102, 'BACKSTAGE', { size: 28, fill: C.white }) +
    t(180, 130, 'Matuê · XTRANHO (2025)', { size: 15, fill: C.head }) +
    t(180, 168, '[', { size: 14, fill: C.head }) +
    `<rect class="pg" x="194" y="158" width="300" height="12" fill="${C.white}" fill-opacity=".85"/>` +
    `<path d="M194 164H494" stroke="#3a3a3a" stroke-dasharray="2 4"/>` +
    t(498, 168, ']', { size: 14, fill: C.head }) +
    t(520, 168, '2:19', { size: 13, fill: C.dim }) +
    t(834, 172, 'ouvir no spotify', { size: 14, fill: C.white, anchor: 'end' }) + arrow(842, 171, C.white);

  save('ouvindo.svg', frame({
    w: W, h: H, left: '[06] ~/ouvindo-agora',
    title: 'Ouvindo agora: BACKSTAGE — Matuê, álbum XTRANHO (2025). Ouvir no Spotify',
    right: eq,
    css: '.eq{transform-box:fill-box;transform-origin:50% 100%;animation:eq ease-in-out infinite alternate}@keyframes eq{from{transform:scaleY(.2)}to{transform:scaleY(1)}}' +
      `.sp{transform-origin:${cx}px ${cy}px;animation:sp 3.2s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}` +
      `.pg{transform-box:fill-box;transform-origin:0 50%;animation:pg ${total}s linear infinite}@keyframes pg{from{transform:scaleX(0)}to{transform:scaleX(1)}}`,
    body,
  }));
}

/* -------------------------------------------------------------- contato */
{
  const W = 880, H = 260;
  const r = rain(W, H, { cols: 22, seed: 29, opacity: 0.18 });
  // cilindro de banco de dados em ASCII, com pontos que acendem
  const db = [
    "   .-~~~~~~~~~~~~-.   ",
    "  (  · · · · · · ·  )  ",
    "  |`-.__________.-'|  ",
    "  |  · · · · · · · |  ",
    "  |`-.__________.-'|  ",
    "  |  · · · · · · · |  ",
    "   `-.__________.-'   ",
  ];
  let dots = '';
  const rr = rng(17);
  [1, 3, 5].forEach((row) => {
    for (let k = 0; k < 7; k++) {
      const x = 40 + (5 + k * 2 + (row === 1 ? 0 : 0)) * 7.8;
      dots += `<circle class="dq" cx="${(x + 3.5).toFixed(1)}" cy="${(88 + row * 22 - 4).toFixed(1)}" r="2.2" fill="${C.white}" style="animation-delay:${(rr() * 1.8).toFixed(2)}s"/>`;
    }
  });
  const body = r.body +
    art(40, 88, db.map((l) => l.replace(/·/g, ' ')), { size: 13, gap: 22 }) + dots +
    t(330, 110, 'bora conversar?', { size: 30, fill: C.white }) +
    t(330, 142, 'vaga, projeto, dados pra analisar ou só trocar ideia.', { size: 15, fill: C.body }) +
    `<text x="330" y="186" font-size="17"><tspan fill="${C.dim}">&gt; </tspan><tspan fill="${C.white}">${EMAIL}</tspan></text>` +
    `<text x="330" y="214" font-size="17"><tspan fill="${C.dim}">&gt; </tspan><tspan fill="${C.white}">${GITHUB}</tspan></text>` +
    `<rect class="bk" x="${330 + (2 + GITHUB.length) * 10.2 + 8}" y="200" width="10" height="18" fill="${C.white}"/>`;
  save('contato.svg', frame({
    w: W, h: H, left: '[07] ~/contato',
    title: `bora conversar? vaga, projeto, dados pra analisar ou só trocar ideia — ${EMAIL} · ${GITHUB}`,
    right: t(856, 29, '-- EOF --', { size: 14, fill: C.head, anchor: 'end' }),
    css: r.css + '.dq{animation:dq 1.8s ease-in-out infinite;opacity:.12}@keyframes dq{0%,100%{opacity:.12}50%{opacity:.9}}' +
      '.bk{animation:bk 1.1s steps(1,end) infinite}@keyframes bk{0%{opacity:1}50%,100%{opacity:0}}',
    body,
  }));
}
