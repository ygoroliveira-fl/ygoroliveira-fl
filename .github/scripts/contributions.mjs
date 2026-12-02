// Desenha o calendário de contribuições do GitHub em ASCII, como SVG animado.
// Uso: node .github/scripts/contributions.mjs USUARIO saida.svg
import { writeFileSync } from 'node:fs';
import { C, esc, t, frame } from '../../tools/lib.mjs';

const [user, out] = process.argv.slice(2);
const html = await (await fetch(`https://github.com/users/${user}/contributions`, { headers: { 'User-Agent': 'profile-readme' } })).text();

const days = new Map(); // "semana,dia" -> [data, nível]
for (const [tag] of html.matchAll(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
  const date = tag.match(/data-date="([\d-]+)"/)?.[1];
  const level = tag.match(/data-level="(\d)"/)?.[1];
  const cell = tag.match(/id="contribution-day-component-(\d+)-(\d+)"/);
  if (date && level && cell) days.set(`${+cell[2]},${+cell[1]}`, [date, +level]);
}
if (!days.size) { console.error('nenhuma contribuição encontrada; mantendo o SVG anterior'); process.exit(0); }

const totalMatch = html.match(/([\d,.]+)\s*contributions?\s*in the last year/);
const total = totalMatch ? +totalMatch[1].replace(/\D/g, '') : 0;
let profile = {};
try { profile = await (await fetch(`https://api.github.com/users/${user}`, { headers: { 'User-Agent': 'profile-readme' } })).json(); } catch {}

const ordered = [...days.values()].sort((a, b) => a[0].localeCompare(b[0])).map(([, l]) => l);
let longest = 0, run = 0;
for (const l of ordered) { run = l ? run + 1 : 0; longest = Math.max(longest, run); }
let current = 0;
const tail = ordered.at(-1) ? ordered : ordered.slice(0, -1); // hoje vazio ainda não quebra a sequência
for (let i = tail.length - 1; i >= 0 && tail[i]; i--) current++;

const CHARS = '·:+#@', COLORS = ['#3a3a3a', '#6b6b6b', '#a3a3a3', '#d6d6d6', '#ffffff'];
const MONTHS = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
const W = 880, H = 304, x0 = 84, y0 = 134, rowH = 20;
const weeks = Math.max(...[...days.keys()].map((k) => +k.split(',')[0])) + 1;
const colW = (W - x0 - 32) / weeks;

let grid = '';
for (let w = 0; w < weeks; w++) {
  let cells = '';
  for (let d = 0; d < 7; d++) {
    const v = days.get(`${w},${d}`);
    if (!v) continue;
    const tw = v[1] >= 2 && (w * 7 + d) % 11 === 0 ? ` class="tw" style="animation-delay:${((w * 7 + d) % 60) / 10}s"` : '';
    cells += `<text x="${(x0 + w * colW + colW / 2).toFixed(1)}" y="${y0 + d * rowH + 15}" fill="${COLORS[v[1]]}"${tw}>${CHARS[v[1]]}</text>`;
  }
  grid += `<g class="c" style="animation-delay:${(w * 0.03).toFixed(2)}s">${cells}</g>`;
}

let labels = '', lastMonth = -1, lastCol = -9;
for (let w = 0; w < weeks; w++) {
  const dates = [0, 1, 2, 3, 4, 5, 6].map((d) => days.get(`${w},${d}`)?.[0]).filter(Boolean).sort();
  if (!dates.length) continue;
  const m = +dates[0].slice(5, 7) - 1;
  if (m !== lastMonth) {
    if (w - lastCol >= 3 && w < weeks - 2) { labels += t((x0 + w * colW).toFixed(1), y0 - 14, MONTHS[m], { size: 14, fill: C.head }); lastCol = w; }
    lastMonth = m;
  }
}
for (const [d, name] of [[1, 'seg'], [3, 'qua'], [5, 'sex']]) labels += t(28, y0 + d * rowH + 15, name, { size: 14, fill: C.dim });

const fmt = (n) => n.toLocaleString('pt-BR');
const side = 'followers' in profile ? `${profile.followers} seguidores · ${profile.public_repos} repositórios` : '';
const today = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const legend = [...CHARS].map((ch, i) => `<tspan fill="${COLORS[i]}">${esc(ch)} </tspan>`).join('');
const gridW = weeks * colW;

const svg = frame({
  w: W, h: H, left: '[05] ~/contribuições',
  title: `${fmt(total)} contribuições no último ano · sequência atual ${current} · maior ${longest} dias${side ? ' · ' + side : ''}, desenhado em ASCII`,
  right: side ? t(W - 24, 29, side, { size: 14, fill: C.head, anchor: 'end' }) : '',
  css: '.g text{font-size:18px;text-anchor:middle}.c{opacity:0;animation:in .5s ease forwards}@keyframes in{from{opacity:0}to{opacity:1}}' +
    '.tw{animation:tw 6s steps(1,end) infinite}@keyframes tw{0%{opacity:.15}4%{opacity:1}8%{opacity:.35}10%,100%{opacity:1}}' +
    `.sc{animation:sc 7s linear 2s infinite;opacity:0}@keyframes sc{0%{transform:translateX(0);opacity:1}100%{transform:translateX(${gridW.toFixed(0)}px);opacity:1}}`,
  body: `<defs><linearGradient id="band"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient></defs>` +
    `<text x="28" y="86" font-size="17"><tspan fill="${C.white}">${fmt(total)}</tspan><tspan fill="${C.head}"> no último ano  ·  sequência atual </tspan><tspan fill="${C.white}">${current}</tspan><tspan fill="${C.head}">  ·  maior </tspan><tspan fill="${C.white}">${longest}</tspan><tspan fill="${C.head}"> dias</tspan></text>` +
    labels + `<g class="g">${grid}</g>` +
    `<rect class="sc" x="${x0 - 60}" y="${y0 - 4}" width="60" height="${7 * rowH + 4}" fill="url(#band)"/>` +
    t(28, H - 22, `atualizado em ${today}`, { size: 14, fill: C.dim }) +
    `<text x="${W - 32}" y="${H - 22}" font-size="15" text-anchor="end"><tspan fill="${C.dim}">menos </tspan>${legend}<tspan fill="${C.dim}">mais</tspan></text>`,
});
writeFileSync(out, svg, 'utf8');
console.log(`${out}: ${weeks} semanas, ${total} contribuições`);
