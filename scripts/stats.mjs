import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, W, largura, numero, txt, svg, moldura, cantos, atraso } from './tema.mjs';
import { iso } from './tres-d.mjs';
import { paraJsonDeContribuicoes } from './contribuicoes.mjs';

const SAIDA = join(dirname(fileURLToPath(import.meta.url)), '..', 'profile');
mkdirSync(SAIDA, { recursive: true });

const TOKEN = process.env.STATS_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('Faltou o token: defina o segredo STATS_TOKEN (ou GH_TOKEN) com leitura dos repositórios do dono. Estatísticas mantidas como estão.');
  process.exit(process.env.GITHUB_ACTIONS ? 0 : 1);
}

async function gql(query, variables = {}) {
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'perfil-stats' },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(`GraphQL falhou (HTTP ${r.status}): ${JSON.stringify(j.errors ?? j)}`);
  return j.data;
}

const base = await gql(`{ viewer { login createdAt contributionsCollection {
  contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } } } }`);
const v = base.viewer;
const cal = v.contributionsCollection.contributionCalendar;

let contribuicoesTotal = 0;
const anoInicio = new Date(v.createdAt).getUTCFullYear();
const anoAtual = new Date().getUTCFullYear();
for (let ano = anoInicio; ano <= anoAtual; ano++) {
  const d = await gql(`query($de: DateTime!, $ate: DateTime!) { viewer { contributionsCollection(from: $de, to: $ate) { contributionCalendar { totalContributions } } } }`,
    { de: `${ano}-01-01T00:00:00Z`, ate: `${ano}-12-31T23:59:59Z` });
  contribuicoesTotal += d.viewer.contributionsCollection.contributionCalendar.totalContributions;
}

const repos = [];
let cursor = null;
do {
  const d = await gql(`query($c: String) { viewer { repositories(first: 100, after: $c, ownerAffiliations: OWNER, isFork: false) {
    pageInfo { hasNextPage endCursor }
    nodes { languages(first: 12, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } } } } }`, { c: cursor });
  const pag = d.viewer.repositories;
  repos.push(...pag.nodes);
  cursor = pag.pageInfo.hasNextPage ? pag.pageInfo.endCursor : null;
} while (cursor);

const dias = cal.weeks.flatMap((w) => w.contributionDays);
let maior = 0;
let corrida = 0;
for (const d of dias) {
  corrida = d.contributionCount > 0 ? corrida + 1 : 0;
  maior = Math.max(maior, corrida);
}
let atual = 0;
for (let i = dias.length - 1; i >= 0; i--) {
  if (dias[i].contributionCount > 0) atual++;
  else if (i !== dias.length - 1) break;
}
const diasAtivos = dias.filter((d) => d.contributionCount > 0).length;
const pico = dias.reduce((a, d) => (d.contributionCount > a.contributionCount ? d : a), dias[0]);

const EXCLUIR = new Set(['Jupyter Notebook', 'ShaderLab']);
const bytes = new Map();
for (const r of repos) {
  for (const e of r.languages.edges) {
    if (EXCLUIR.has(e.node.name)) continue;
    const a = bytes.get(e.node.name) ?? { size: 0, color: e.node.color ?? C.suave };
    a.size += e.size;
    bytes.set(e.node.name, a);
  }
}
const totalBytes = [...bytes.values()].reduce((s, l) => s + l.size, 0);
const linguagens = [...bytes.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 8)
  .map(([nome, l]) => ({ nome, cor: l.color, pct: (l.size / totalBytes) * 100 }));

const hoje = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const dataBR = (iso8601) => iso8601.split('-').reverse().slice(0, 2).join('/');

const valores = dias.map((d) => d.contributionCount).filter((n) => n > 0).sort((a, b) => a - b);
const q = (p) => valores[Math.min(valores.length - 1, Math.floor(p * valores.length))] ?? 1;
const cortes = [q(0.25), q(0.5), q(0.8)];
const nivel = (n) => (n === 0 ? 0 : n <= cortes[0] ? 1 : n <= cortes[1] ? 2 : n <= cortes[2] ? 3 : 4);
const CORES_NIVEL = ['#16232c', '#0e4a5e', '#1689a8', C.ceu, C.argila];

function cartaoStats() {
  const tiles = [
    [numero(cal.totalContributions), 'contribuições nos últimos 12 meses', C.ceu],
    [numero(contribuicoesTotal), `contribuições desde ${anoInicio}`, C.argila],
    [numero(diasAtivos), 'dias com contribuição no último ano', C.menta],
    [numero(repos.length), 'repositórios, privados incluídos', C.violeta],
    [`${maior} dias`, 'maior sequência sem parar', C.ouro],
    [`${anoAtual - anoInicio} anos`, 'de GitHub', C.rosa],
  ];
  const gap = 14;
  const wt = (W - 72 - gap * 2) / 3;
  const ht = 92;
  let corpo = txt(36, 42, `ATUALIZADO EM ${hoje} · INCLUI REPOSITÓRIOS PRIVADOS`, { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 });
  if (atual > 1) {
    const rotulo = `SEQUÊNCIA ATUAL: ${atual} DIAS`;
    corpo += `<circle cx="${W - 36 - largura(rotulo, 11, true) - rotulo.length - 14}" cy="38" r="3.5" fill="${C.menta}" class="pulso"/>`
      + txt(W - 36, 42, `SEQUÊNCIA ATUAL: ${atual} DIAS`, { tam: 11, cor: C.menta, mono: true, peso: 700, ls: 1, ancora: 'end' });
  }
  tiles.forEach(([n, r, cor], i) => {
    const x = 36 + (i % 3) * (wt + gap);
    const y = 62 + Math.floor(i / 3) * (ht + gap);
    corpo += `<g class="in" ${atraso(i, 0.15, 0.1)}><rect x="${x}" y="${y}" width="${wt}" height="${ht}" rx="10" fill="${C.painel2}"/>`
      + `<rect x="${x}" y="${y + 18}" width="3" height="${ht - 36}" rx="1.5" fill="${cor}"/>`
      + txt(x + 20, y + 44, n, { tam: 30, cor, peso: 800 })
      + txt(x + 20, y + 70, r, { tam: 12.5, cor: C.suave }) + '</g>';
  });
  const h = 62 + ht * 2 + gap + 30;
  return svg(W, h, 'Estatísticas do GitHub, contando os repositórios privados', moldura(W, h, C.ceu, { brilho: 'tl' }) + cantos(W, h) + corpo);
}

function cartaoLinguagens() {
  let corpo = txt(36, 42, 'LINGUAGENS · POR VOLUME DE CÓDIGO NOS MEUS REPOSITÓRIOS', { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 });
  const yb = 60;
  const wb = W - 72;
  corpo += `<defs><clipPath id="bar"><rect x="36" y="${yb}" width="${wb}" height="14" rx="7"/></clipPath></defs><g clip-path="url(#bar)">`;
  let x = 36;
  const soma = linguagens.reduce((s, l) => s + l.pct, 0);
  linguagens.forEach((l, i) => {
    const w = (l.pct / soma) * wb;
    corpo += `<rect x="${x}" y="${yb}" width="0" height="14" fill="${l.cor}"><animate attributeName="width" from="0" to="${w + 0.5}" dur=".8s" begin="${(0.2 + i * 0.15).toFixed(2)}s" fill="freeze"/></rect>`;
    x += w;
  });
  corpo += '</g>';
  const wc = wb / 4;
  linguagens.forEach((l, i) => {
    const cx = 36 + (i % 4) * wc;
    const cy = yb + 50 + Math.floor(i / 4) * 30;
    corpo += `<g class="in" ${atraso(i, 0.4, 0.08)}><circle cx="${cx + 6}" cy="${cy - 4}" r="6" fill="${l.cor}"/>`
      + txt(cx + 20, cy, l.nome, { tam: 13.5 })
      + txt(cx + 26 + largura(l.nome, 13.5), cy, `${l.pct.toFixed(1).replace('.', ',')}%`, { tam: 12, cor: C.suave, mono: true }) + '</g>';
  });
  const h = yb + 50 + Math.ceil(linguagens.length / 4) * 30 + 14;
  return svg(W, h, `Linguagens mais usadas: ${linguagens.map((l) => `${l.nome} ${l.pct.toFixed(1)}%`).join(', ')}`, moldura(W, h, C.violeta) + corpo);
}

function mapa() {
  const passo = 14;
  const cel = 11;
  const x0 = 66;
  const y0 = 80;
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  let corpo = txt(36, 42, `${numero(cal.totalContributions)} CONTRIBUIÇÕES NOS ÚLTIMOS 12 MESES`, { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 });
  let mesAnterior = -1;
  cal.weeks.forEach((s, i) => {
    const m = new Date(`${s.contributionDays[0].date}T12:00:00Z`).getUTCMonth();
    if (m !== mesAnterior && i < cal.weeks.length - 2) {
      corpo += txt(x0 + i * passo, y0 - 10, meses[m], { tam: 11, cor: C.suave, mono: true });
      mesAnterior = m;
    }
    corpo += `<g class="in" style="animation-delay:${(i * 0.025).toFixed(3)}s">`;
    s.contributionDays.forEach((d) => {
      const dia = new Date(`${d.date}T12:00:00Z`).getUTCDay();
      corpo += `<rect x="${x0 + i * passo}" y="${y0 + dia * passo}" width="${cel}" height="${cel}" rx="2.5" fill="${CORES_NIVEL[nivel(d.contributionCount)]}"><title>${d.date}: ${d.contributionCount}</title></rect>`;
    });
    corpo += '</g>';
  });
  ['seg', 'qua', 'sex'].forEach((n, i) => { corpo += txt(36, y0 + (1 + i * 2) * passo + 9, n, { tam: 10.5, cor: C.suave, mono: true }); });
  const yl = y0 + 7 * passo + 22;
  let lx = W - 36 - 5 * passo - 34;
  corpo += txt(lx - 8, yl + 9, 'menos', { tam: 11, cor: C.suave, mono: true, ancora: 'end' });
  CORES_NIVEL.forEach((c) => { corpo += `<rect x="${lx}" y="${yl}" width="${cel}" height="${cel}" rx="2.5" fill="${c}"/>`; lx += passo; });
  corpo += txt(lx + 4, yl + 9, 'mais', { tam: 11, cor: C.suave, mono: true });
  const h = yl + cel + 28;
  return svg(W, h, 'Contribuições no último ano', moldura(W, h, C.menta) + corpo);
}

function mapa3d() {
  const u = 12;
  const semanas = cal.weeks.length;
  const ox = (W - (semanas + 7) * u * 0.866) / 2 + 7 * u * 0.866;
  const oy = 150;
  const { caixa, p } = iso(ox, oy, u);
  const maxN = Math.max(...dias.map((d) => d.contributionCount), 1);
  let corpo = txt(36, 42, `${numero(cal.totalContributions)} CONTRIBUIÇÕES · ÚLTIMOS 12 MESES EM 3D`, { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 })
    + txt(36, 64, 'Cada coluna é um dia; a altura é quanto eu commitei.', { tam: 14, cor: C.corpo });
  let picoXY = null;
  cal.weeks.forEach((s, i) => {
    corpo += `<g class="sobe" style="animation-delay:${(0.1 + i * 0.03).toFixed(2)}s">`;
    s.contributionDays.forEach((d) => {
      const dia = new Date(`${d.date}T12:00:00Z`).getUTCDay();
      const n = d.contributionCount;
      const alt = n === 0 ? 0.12 : 0.3 + Math.sqrt(n / maxN) * 6.2;
      corpo += caixa(i, dia, 0.8, 0.8, alt, CORES_NIVEL[nivel(n)], { aresta: n > 0 });
      if (d === pico) picoXY = p(i + 0.4, dia + 0.4, alt);
    });
    corpo += '</g>';
  });
  if (picoXY) {
    const [px, py] = picoXY;
    corpo += `<g class="in" style="animation-delay:2.2s"><line x1="${px}" y1="${py - 4}" x2="${px}" y2="${py - 34}" stroke="${C.argila}" stroke-opacity=".8"/>`
      + `<circle cx="${px}" cy="${py - 4}" r="3" fill="${C.argila}"/>`
      + txt(px, py - 42, `pico: ${pico.contributionCount} em ${dataBR(pico.date)}`, { tam: 12, cor: C.argila, mono: true, peso: 700, ancora: 'middle' }) + '</g>';
  }
  const fundo = p(semanas, 7, 0)[1];
  const h = Math.ceil(fundo + 34);
  return svg(W, h, `Contribuições do último ano em 3D. Pico de ${pico.contributionCount} em ${pico.date}.`, moldura(W, h, C.argila, { brilho: 'br' }) + cantos(W, h) + corpo,
    '.sobe{animation:sobe .9s cubic-bezier(.2,.7,.2,1) both}@keyframes sobe{from{opacity:0;transform:translateY(-26px)}to{opacity:1;transform:none}}');
}

writeFileSync(join(SAIDA, 'contribuicoes.json'), `${JSON.stringify(paraJsonDeContribuicoes(cal.weeks, new Date()), null, 2)}\n`);
writeFileSync(join(SAIDA, 'stats.svg'), cartaoStats());
writeFileSync(join(SAIDA, 'langs.svg'), cartaoLinguagens());
writeFileSync(join(SAIDA, 'heatmap.svg'), mapa());
writeFileSync(join(SAIDA, 'heatmap-3d.svg'), mapa3d());
console.log(`stats de ${v.login}: ${cal.totalContributions} contribuições no ano, ${contribuicoesTotal} desde ${anoInicio}, ${repos.length} repositórios, maior sequência ${maior}, atual ${atual}, pico ${pico.contributionCount} em ${pico.date}`);
console.log('linguagens:', linguagens.map((l) => `${l.nome} ${l.pct.toFixed(1)}%`).join(', '));
