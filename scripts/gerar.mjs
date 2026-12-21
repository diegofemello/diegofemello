import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, W, MONO, esc, largura, quebrar, txt, linhas, pilula, pilulas, svg, moldura, cantos, atraso } from './tema.mjs';
import { cenaArquitetura, tesserato } from './tres-d.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = join(RAIZ, 'profile');
mkdirSync(SAIDA, { recursive: true });
const DA_ACTION = new Set(['stats.svg', 'langs.svg', 'heatmap.svg', 'heatmap-3d.svg']);
for (const f of readdirSync(SAIDA)) if (f.endsWith('.svg') && !DA_ACTION.has(f)) rmSync(join(SAIDA, f));

const PUBLICADO = { bit: true, harness: true };

const CSS_3D ='.sobe{animation:sobe .9s cubic-bezier(.2,.7,.2,1) both}@keyframes sobe{from{opacity:0;transform:translateY(-34px)}to{opacity:1;transform:none}}'
  + '.fluxo{animation:fluxo 1s linear infinite}@keyframes fluxo{to{stroke-dashoffset:-24}}';

function cabecalho() {
  const w = 1200;
  const h = 360;
  const frases = [
    'desenhando microsserviços em Node e .NET',
    'criando o design system da Firjan',
    'automatizando esteiras no Azure DevOps',
    'orquestrando agentes com Claude Code',
  ];
  const dur = 16;
  const janela = 1 / frases.length;
  let clips = '';
  let digitadas = '';
  frases.forEach((f, i) => {
    const largo = largura(f, 19, true);
    const a = i * janela;
    const tipo = a + janela * 0.36;
    const fica = a + janela * 0.9;
    const fim = a + janela;
    const kt = i === 0 ? `0;${tipo};${fica};${fim};1` : `0;${a};${tipo};${fica};${fim}${fim < 1 ? ';1' : ''}`;
    const vals = i === 0 ? `0;${largo};${largo};0;0` : `0;0;${largo};${largo};0${fim < 1 ? ';0' : ''}`;
    clips += `<clipPath id="ty${i}"><rect x="96" y="226" height="34" width="0"><animate attributeName="width" dur="${dur}s" repeatCount="indefinite" calcMode="linear" keyTimes="${kt.split(';').map((v) => (+v).toFixed(4)).join(';')}" values="${vals}"/></rect></clipPath>`;
    digitadas += `<g clip-path="url(#ty${i})">${txt(96, 250, f, { tam: 19, mono: true })}</g>`;
  });

  const kw = C.violeta;
  const tipo = C.menta;
  const prop = C.ceu;
  const str = C.argila;
  const pt = C.suave;
  const codigo = [
    [['var', kw], [' diego ', C.texto], ['= ', pt], ['new ', kw], ['Dev', tipo]],
    [['{', pt]],
    [['    Cargo', prop], [' = ', pt], ['"Tech Lead · Firjan"', str], [',', pt]],
    [['    Stack', prop], [' = ', pt], ['[', pt], ['"Node"', str], [', ', pt], ['".NET"', str], [', ', pt], ['"Angular"', str], [', ', pt], ['"Azure"', str], ['],', pt]],
    [['    Foco', prop], [' = ', pt], ['[', pt], ['"arquitetura"', str], [', ', pt], ['"DevOps"', str], [', ', pt], ['"IA"', str], ['],', pt]],
    [['    IA', prop], [' = ', pt], ['"Claude Code + MCP"', str], [',', pt]],
    [['    Bit', prop], [' = ', pt], ['"+1.000 usuários ativos"', str], [',', pt]],
    [['};', pt]],
  ];
  let editor = `<rect x="690" y="62" width="456" height="240" rx="12" fill="${C.painel}" stroke="${C.borda}"/>`
    + `<path d="M690 74 a12 12 0 0 1 12 -12 h432 a12 12 0 0 1 12 12 v20 h-456z" fill="${C.painel2}"/>`
    + `<path d="M700 94 v-24 a6 6 0 0 1 6 -6 h96 a6 6 0 0 1 6 6 v24z" fill="${C.painel}"/>`
    + `<rect x="706" y="64" width="96" height="2" rx="1" fill="${C.ceu}"/>`
    + txt(716, 85, 'Diego.cs', { tam: 12, mono: true })
    + txt(790, 85, '×', { tam: 13, cor: C.suave, mono: true })
    + txt(1132, 85, 'C# · .NET 8', { tam: 11, cor: C.suave, mono: true, ancora: 'end' });
  codigo.forEach((linha, i) => {
    const y = 126 + i * 21.5;
    const spans = linha.map(([s, cor]) => `<tspan fill="${cor}">${esc(s)}</tspan>`).join('');
    editor += `<g class="in" ${atraso(i, 0.6, 0.18)}>`
      + `<text x="722" y="${y}" font-family="${MONO}" font-size="12" fill="${C.apagado}" text-anchor="end">${i + 1}</text>`
      + `<text x="738" y="${y}" font-family="${MONO}" font-size="13.5" xml:space="preserve">${spans}</text></g>`;
  });
  editor += `<rect x="760" y="${126 + 7 * 21.5 - 13}" width="8" height="16" fill="${C.ceu}" class="cursor"/>`;

  const corpo = `<defs><pattern id="pt" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${C.ceu}" fill-opacity=".09"/></pattern>`
    + `<radialGradient id="g1" cx=".14" cy=".2" r=".55"><stop offset="0" stop-color="${C.ceu}" stop-opacity=".24"/><stop offset="1" stop-color="${C.ceu}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="g2" cx=".86" cy=".92" r=".5"><stop offset="0" stop-color="${C.argila}" stop-opacity=".18"/><stop offset="1" stop-color="${C.argila}" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="nm" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${C.ceu}"/><stop offset="1" stop-color="${C.argila}"/></linearGradient>`
    + `<clipPath id="rv"><rect x="0" y="0" width="0" height="${h}"><animate attributeName="width" from="0" to="680" dur="1.3s" begin=".15s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .2 1"/></rect></clipPath>${clips}</defs>`
    + `<rect width="${w}" height="${h}" rx="14" fill="${C.fundo}"/><rect width="${w}" height="${h}" rx="14" fill="url(#pt)"/>`
    + `<rect width="${w}" height="${h}" rx="14" fill="url(#g1)"/><rect width="${w}" height="${h}" rx="14" fill="url(#g2)"/>`
    + `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="14" fill="none" stroke="${C.borda}"/>`
    + `<circle cx="66" cy="52" r="4.5" fill="${C.menta}" class="pulso"/>`
    + txt(80, 57, 'diegofemello  ·  online  ·  Rio de Janeiro, RJ', { tam: 12.5, cor: C.suave, mono: true, ls: 1.5 })
    + `<g clip-path="url(#rv)">${txt(56, 150, 'Diego Mello', { tam: 88, peso: 800, ls: -2, extra: 'fill="url(#nm)"' }).replace(`fill="${C.texto}"`, '')}</g>`
    + `<rect x="62" y="170" width="0" height="4" rx="2" fill="${C.ceu}"><animate attributeName="width" from="0" to="120" dur=".9s" begin=".9s" fill="freeze"/></rect>`
    + `<rect x="188" y="170" width="0" height="4" rx="2" fill="${C.argila}"><animate attributeName="width" from="0" to="36" dur=".6s" begin="1.3s" fill="freeze"/></rect>`
    + txt(62, 206, 'TECH LEAD · FIRJAN   /   FULL STACK NODE · .NET · ANGULAR', { tam: 14, cor: C.ceu, mono: true, peso: 600, ls: 2.5 })
    + txt(64, 250, '›', { tam: 22, cor: C.menta, mono: true, peso: 700 })
    + digitadas
    + txt(64, 290, 'ARQUITETURA · DEVOPS · DESIGN SYSTEM · IA', { tam: 12, cor: C.suave, mono: true, ls: 2.5 })
    + editor;
  return svg(w, h, 'Diego Mello, Tech Lead na Firjan e desenvolvedor full stack .NET e Angular', corpo);
}

function titulo(num, comando, rotulo, cor) {
  const h = 50;
  const prompt = [['PS ', C.ceu], ['C:\\diego', C.menta], ['> ', C.suave]];
  const partes = [...prompt, ...comando];
  const total = partes.reduce((s, [t]) => s + t.length, 0);
  const spans = partes.map(([t, c], i) => `<tspan fill="${c}"${i >= prompt.length && c === C.texto ? ' font-weight="700"' : ''}>${esc(t)}</tspan>`).join('');
  const corpo = `<rect x=".5" y=".5" width="${W - 1}" height="${h - 1}" rx="10" fill="${C.painel}" stroke="${C.borda}"/>`
    + `<rect x="0" y="12" width="4" height="26" rx="2" fill="${cor}"/>`
    + txt(22, 31, num, { tam: 13, cor, mono: true, peso: 700 })
    + `<text x="52" y="31" font-family="${MONO}" font-size="15" xml:space="preserve">${spans}</text>`
    + `<rect x="${52 + total * 15 * 0.6 + 3}" y="18" width="9" height="17" fill="${cor}" class="cursor"/>`
    + txt(858, 30, rotulo, { tam: 11, cor: C.suave, mono: true, ls: 2, ancora: 'end' });
  return svg(W, h, `${num} / ${rotulo}`, corpo);
}

function sobre() {
  const h = 452;
  const intro = quebrar('Desenvolvedor full stack no Rio de Janeiro. Comecei em 2015 no suporte de infraestrutura e hoje sou Tech Lead no núcleo de desenvolvimento avançado da Firjan.', 540, 18);
  const itens = [
    ['AGORA', C.ceu, 'Tech Lead e dev full stack na Firjan, desde 2021'],
    ['CONSTRÓI', C.violeta, 'Microsserviços em Node/NestJS e .NET 8, front em Angular e Ionic'],
    ['ENTREGA', C.menta, 'Esteiras no Azure DevOps, Terraform e Kubernetes no AKS'],
    ['CRIOU', C.rosa, 'O design system da Firjan, do Figma ao Storybook'],
    ['IA', C.argila, 'Agentes, servidores MCP e harness de IA com Claude'],
    ['NAS HORAS VAGAS', C.ouro, 'O Bit: comunidade no WhatsApp com PWA de jogos'],
    ['SITE', C.ceu, 'diegomello.me, portfólio em 3D com chat de IA'],
  ];
  let corpo = moldura(W, h, C.ceu, { brilho: 'tl', faixa: false }) + cantos(W, h)
    + linhas(intro, 40, 56, 28, { tam: 18 })
    + tesserato({ cx: 742, cy: 98, escala: 190 })
    + txt(742, 196,'tesserato · 4D → 2D', { tam: 10.5, cor: C.apagado, mono: true, ancora: 'middle' });
  const yDiv = 176;
  corpo += `<line x1="40" y1="${yDiv}" x2="600" y2="${yDiv}" stroke="${C.borda}"/>`
    + `<rect x="40" y="${yDiv - 2}" width="0" height="4" rx="2" fill="${C.ceu}"><animate attributeName="width" from="0" to="56" dur="1s" begin=".3s" fill="freeze"/></rect>`;
  itens.forEach(([rot, cor, texto], i) => {
    const y = 214 + i * 33;
    corpo += `<g class="in" ${atraso(i, 0.4, 0.13)}>`
      + `<rect x="42" y="${y - 9}" width="8" height="8" fill="${cor}" transform="rotate(45 46 ${y - 5})"/>`
      + txt(64, y, rot, { tam: 12, cor, mono: true, peso: 700, ls: 2 })
      + txt(232, y + 1, texto, { tam: 16 })
      + '</g>';
  });
  return svg(W, h, `Sobre: ${intro.join(' ')} ${itens.map((i) => `${i[0]}: ${i[2]}`).join('. ')}.`, corpo);
}

const MARCOS = [
  ['2015', 'Infraestrutura', 'Randstad · suporte a sistemas aeroportuários', C.menta],
  ['2018', 'Graduação em ADS', 'Análise e Desenvolvimento de Sistemas · Estácio', C.violeta],
  ['2021', 'Firjan', 'De analista de sistemas a Tech Lead', C.ceu],
  ['2021', 'Pós em Cloud', 'Arquitetura e Projetos de Cloud Computing · Estácio', C.ceu],
  ['2022', 'Nasce o Bit', 'Bot em grupos de WhatsApp', C.ouro],
  ['2023', 'MBA em Data Science', 'Data Science & Analytics · USP/Esalq', C.menta],
  ['2024', 'Site do Bit', 'PWA de jogos e coleção, com a mesma economia do bot', C.ouro],
];

function trajetoria() {
  const n = MARCOS.length;
  const passo = (W - 80) / n;
  const yL = 64;
  let corpo = `<defs><linearGradient id="tl" x1="0" x2="1"><stop offset="0" stop-color="${C.menta}"/><stop offset=".5" stop-color="${C.ceu}"/><stop offset="1" stop-color="${C.ouro}"/></linearGradient></defs>`
    + `<line x1="40" y1="${yL}" x2="${W - 40}" y2="${yL}" stroke="${C.borda}" stroke-width="2"/>`
    + `<rect x="40" y="${yL - 1}" width="0" height="2" fill="url(#tl)"><animate attributeName="width" from="0" to="${W - 80}" dur="2.2s" begin=".2s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .2 1"/></rect>`;
  let maxY = 0;
  MARCOS.forEach(([ano, tit, sub, cor], i) => {
    const x = 40 + i * passo + 6;
    const lt = quebrar(tit, passo - 18, 14.5);
    const ls = quebrar(sub, passo - 18, 12);
    corpo += `<g class="in" ${atraso(i, 0.3, 0.2)}>`
      + txt(x, yL - 18, ano, { tam: 13, cor, mono: true, peso: 700, ls: 1 })
      + `<circle cx="${x + 7}" cy="${yL}" r="11" fill="none" stroke="${cor}" stroke-opacity=".3" stroke-dasharray="2 4"><animateTransform attributeName="transform" type="rotate" from="0 ${x + 7} ${yL}" to="360 ${x + 7} ${yL}" dur="10s" repeatCount="indefinite"/></circle>`
      + `<circle cx="${x + 7}" cy="${yL}" r="6" fill="${C.painel}" stroke="${cor}" stroke-width="2.5"/>`
      + linhas(lt, x, yL + 36, 19, { tam: 14.5, peso: 700 })
      + linhas(ls, x, yL + 40 + lt.length * 19, 16.5, { tam: 12, cor: C.suave })
      + '</g>';
    maxY = Math.max(maxY, yL + 40 + lt.length * 19 + ls.length * 16.5);
  });
  const h = Math.ceil(maxY + 18);
  return svg(W, h, `Trajetória: ${MARCOS.map((m) => `${m[0]} ${m[1]}`).join(', ')}`, moldura(W, h, C.violeta, { brilho: 'tr' }) + corpo);
}

function certificacoes() {
  const certs = [
    ['MICROSOFT', 'Azure Fundamentals', C.ceu],
    ['ITIL', 'ITIL 4 Foundation', C.menta],
    ['SCRUM', 'Scrum Foundation Professional', C.violeta],
    ['ANTHROPIC', 'Claude 101', C.argila],
    ['WEB', 'Web Designer Developer', C.rosa],
  ];
  const gap = 12;
  const wc = (W - gap * 4) / 5;
  const h = 168;
  let corpo = '';
  certs.forEach(([emissor, nome, cor], i) => {
    const x = i * (wc + gap);
    const cx = x + 36;
    corpo += `<g class="in" ${atraso(i, 0.2, 0.15)}>`
      + `<rect x="${x + 0.5}" y=".5" width="${wc - 1}" height="${h - 1}" rx="12" fill="${C.painel}" stroke="${C.borda}"/>`
      + `<rect x="${x}" y="0" width="${wc}" height="4" rx="2" fill="${cor}"/>`
      + `<circle cx="${cx}" cy="46" r="20" fill="${cor}" fill-opacity=".12" stroke="${cor}" stroke-opacity=".6" stroke-width="2"/>`
      + `<circle cx="${cx}" cy="46" r="26" fill="none" stroke="${cor}" stroke-opacity=".25" stroke-dasharray="3 5"><animateTransform attributeName="transform" type="rotate" from="0 ${cx} 46" to="360 ${cx} 46" dur="14s" repeatCount="indefinite"/></circle>`
      + `<path d="M${cx - 8} 46 l5 5 l10 -11" fill="none" stroke="${cor}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
      + txt(x + 18, 96, emissor, { tam: 10.5, cor, mono: true, peso: 700, ls: 2 })
      + linhas(quebrar(nome, wc - 34, 14), x + 18, 118, 18, { tam: 14, peso: 700 })
      + '</g>';
  });
  return svg(W, h, `Certificações: ${certs.map((c) => c[1]).join(', ')}`, corpo);
}

function bit() {
  const p = 36;
  let y = 40;
  let corpo = '';
  corpo += txt(p, y, 'PROJETO PESSOAL · NO AR DESDE 2022', { tam: 11, cor: C.ouro, mono: true, peso: 700, ls: 2.5 });
  const sel1 = pilula(W - p - 210, y - 16, 'CÓDIGO PRIVADO', C.suave, 10.5);
  const xNoAr = W - p - 210 + sel1.w + 8;
  corpo += sel1.svg
    + `<rect x="${xNoAr}" y="${y - 16}" width="76" height="24" rx="12" fill="${C.menta}" fill-opacity=".12" stroke="${C.menta}" stroke-opacity=".5"/>`
    + `<circle cx="${xNoAr + 13}" cy="${y - 4}" r="3.5" fill="${C.menta}" class="pulso"/>`
    + txt(xNoAr + 44, y + 0.5, 'NO AR', { tam: 10.5, cor: C.menta, mono: true, peso: 700, ls: 1, ancora: 'middle' });
  y += 46;
  corpo += `<g transform="translate(${p + 22} ${y - 12})"><g><animateTransform attributeName="transform" type="scale" values="1 1;0.08 1;1 1" keyTimes="0;.5;1" dur="3.2s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>`
    + `<circle r="22" fill="${C.ouro}" fill-opacity=".16" stroke="${C.ouro}" stroke-width="2.5"/>`
    + `<circle r="16" fill="none" stroke="${C.ouro}" stroke-opacity=".5" stroke-dasharray="2 3"/>`
    + txt(0, 8, '₿', { tam: 22, cor: C.ouro, peso: 800, ancora: 'middle' }) + '</g></g>'
    + txt(p + 58, y, 'Bit', { tam: 34, peso: 800 })
    + txt(p + 118, y - 2, 'comunidade no WhatsApp + PWA de jogos', { tam: 16, cor: C.suave });
  y += 34;
  const desc = quebrar('Começou em 2022 como bot em grupos de WhatsApp. Em 2024 ganhou o site, um PWA com coleção de cards e itens, missões, raids, leilões e dezenas de minigames, com a mesma economia do bot. Hoje também atende no Discord.', W - p * 2, 15);
  corpo += linhas(desc, p, y, 23, { tam: 15, cor: C.corpo });
  y += desc.length * 23 + 6;
  const numeros = [['1 milhão', 'lançamentos na economia'], ['324 mil', 'itens colecionados'], ['+1 mil', 'usuários ativos'], ['410', 'comandos no ar'], ['49', 'grupos'], ['6 mil', 'commits']];
  const gap = 10;
  const wn = (W - p * 2 - gap * 5) / 6;
  numeros.forEach(([n, r], i) => {
    const x = p + i * (wn + gap);
    corpo += `<g class="in" ${atraso(i, 0.3, 0.1)}><rect x="${x}" y="${y}" width="${wn}" height="78" rx="10" fill="${C.painel2}"/>`
      + `<rect x="${x}" y="${y}" width="${wn}" height="2" rx="1" fill="${C.ouro}" fill-opacity=".6"/>`
      + txt(x + 14, y + 33, n, { tam: 22, cor: C.ouro, peso: 800 })
      + linhas(quebrar(r, wn - 26, 11.5), x + 14, y + 53, 15, { tam: 11.5, cor: C.suave }) + '</g>';
  });
  y += 78 + 28;
  corpo += txt(p, y, 'ENGENHARIA', { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 });
  y += 12;
  const eng = pilulas([
    ['arquitetura em serviços', C.violeta], ['resiliência', C.menta], ['observabilidade', C.ceu], ['CI/CD', C.ceu],
    ['performance', C.argila], ['UX mobile-first', C.rosa], ['segurança e privacidade', C.menta], ['4,3 mil arquivos de teste', C.ouro],
  ], p, y, W - p * 2);
  corpo += eng.svg;
  y += eng.altura + 26;
  corpo += txt(p, y, 'STACK', { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 });
  y += 12;
  const st = pilulas(['NestJS 12', 'Angular 22', 'Ionic', 'MongoDB', 'RabbitMQ', 'Azure', 'Discord', 'Claude', 'MCP'], p, y, W - p * 2 - 170, C.ouro);
  corpo += st.svg + (PUBLICADO.bit ? txt(W - p, y + 17, 'estudo de caso →', { tam: 14, cor: C.ouro, peso: 700, ancora: 'end' }) : '');
  const h = y + st.altura + 30;
  return svg(W, h, 'Bit: comunidade no WhatsApp com PWA de jogos. 1 milhão de lançamentos na economia, 324 mil itens colecionados, mais de mil usuários ativos, 410 comandos, 49 grupos, 6 mil commits.', moldura(W, h, C.ouro) + corpo);
}

function site() {
  const p = 36;
  const cor = C.ceu;
  let y = 40;
  let corpo = txt(p, y, 'PORTFÓLIO · NO AR · PT E EN', { tam: 11, cor, mono: true, peso: 700, ls: 2.5 });
  const sel = pilula(W - p - 150, y - 16, 'CÓDIGO PÚBLICO', C.suave, 10.5);
  corpo += sel.svg;
  y += 46;
  corpo += txt(p, y, 'diegomello.me', { tam: 34, peso: 800 })
    + txt(p + 278, y - 2, 'portfólio em 3D com chat de IA', { tam: 16, cor: C.suave });
  y += 34;
  const desc = quebrar('Site interativo feito em Astro, Three.js e TypeScript. Cada capítulo (Bit, harness, Firjan e trajetória) vira uma cena 3D na rolagem, com paradas, um mergulho da órbita até o Rio à noite e uma sala com objetos clicáveis.', W - p * 2, 15);
  corpo += linhas(desc, p, y, 23, { tam: 15, cor: C.corpo });
  y += desc.length * 23 + 4;
  const chat = quebrar('O chat "pergunte sobre a minha carreira" responde com Claude, pela API em NestJS do Bit, com limite por IP, cota diária, teto de gasto e guarda de saída.', W - p * 2, 15);
  corpo += linhas(chat, p, y, 23, { tam: 15, cor: C.corpo });
  y += chat.length * 23 + 8;
  const numeros = [['≤ 100 KB', 'primeira tela, checado no build'], ['≤ 30 KB', 'de JavaScript inicial'], ['sem WebGL', 'cai para uma versão estática'], ['a cada push', 'deploy no Azure Static Web Apps']];
  const gap = 10;
  const wn = (W - p * 2 - gap * 3) / 4;
  numeros.forEach(([n, r], i) => {
    const x = p + i * (wn + gap);
    corpo += `<g class="in" ${atraso(i, 0.3, 0.1)}><rect x="${x}" y="${y}" width="${wn}" height="78" rx="10" fill="${C.painel2}"/>`
      + `<rect x="${x}" y="${y}" width="${wn}" height="2" rx="1" fill="${cor}" fill-opacity=".6"/>`
      + txt(x + 14, y + 33, n, { tam: 21, cor, peso: 800 })
      + linhas(quebrar(r, wn - 26, 11.5), x + 14, y + 53, 15, { tam: 11.5, cor: C.suave }) + '</g>';
  });
  y += 78 + 28;
  corpo += txt(p, y, 'STACK', { tam: 11, cor: C.suave, mono: true, peso: 700, ls: 2 });
  y += 12;
  const st = pilulas(['Astro', 'Three.js', 'TypeScript', 'WebGL', 'Claude', 'NestJS', 'Azure Static Web Apps'], p, y, W - p * 2 - 150, cor);
  corpo += st.svg + txt(W - p, y + 17, 'abrir o site →', { tam: 14, cor, peso: 700, ancora: 'end' });
  const h = y + st.altura + 30;
  return svg(W, h, 'diegomello.me: portfólio interativo em 3D com chat de IA, em português e inglês, feito em Astro, Three.js e TypeScript. Primeira tela de até 100 KB, JavaScript inicial de até 30 KB, versão estática sem WebGL e deploy no Azure Static Web Apps a cada push.', moldura(W, h, cor, { brilho: 'tl' }) + corpo);
}

function arquitetura() {
  const h = 520;
  const blocos = {
    whatsapp: { x: 0, y: 0, w: 2, d: 2, h: 1.2, cor: C.menta, nome: 'WhatsApp', sub: '49 grupos' },
    discord: { x: 0, y: 4.2, w: 2, d: 2, h: 1.2, cor: C.violeta, nome: 'Discord', sub: 'servidor' },
    gateway: { x: 5.2, y: 2.1, w: 2, d: 2, h: 1.9, cor: C.ceu, nome: 'gateway', sub: 'NestJS · sessões' },
    rabbit: { x: 3.9, y: -3.1, w: 2, d: 2, h: 1, cor: C.argila, nome: 'RabbitMQ', sub: 'filas + DLQ' },
    api: { x: 13.2, y: 1.9, w: 2.4, d: 2.4, h: 2.6, cor: C.violeta, nome: 'API', sub: '410 comandos' },
    mongo: { x: 13.4, y: 6.6, w: 2, d: 2, h: 1.1, cor: C.menta, nome: 'MongoDB', sub: '3 bancos' },
    media: { x: 13.4, y: -3.6, w: 2, d: 2, h: 1.4, cor: C.rosa, nome: 'media', sub: 'imagens em canvas' },
    pwa: { x: 18.6, y: 2.6, w: 1.2, d: 1.6, h: 3.2, cor: C.ouro, nome: 'PWA', sub: 'Angular + Ionic' },
  };
  const cabos = [
    ['whatsapp', 'gateway', C.menta], ['discord', 'gateway', C.violeta], ['gateway', 'api', C.ceu],
    ['api', 'rabbit', C.argila], ['rabbit', 'gateway', C.argila], ['api', 'mongo', C.menta], ['api', 'media', C.rosa], ['api', 'pwa', C.ouro],
  ];
  const cena = cenaArquitetura({ area: { x: 30, y: 96, w: W - 60, h: h - 120 }, blocos, cabos });
  const corpo = moldura(W, h, C.ceu, { brilho: 'br' }) + cantos(W, h)
    + txt(36, 40, 'BIT · ARQUITETURA', { tam: 11, cor: C.ceu, mono: true, peso: 700, ls: 2.5 })
    + txt(36, 66, 'A mensagem vai do gateway à API', { tam: 18, peso: 700 })
    + txt(36, 88, 'e a resposta volta pela fila do RabbitMQ até o grupo, ou ao vivo no site.', { tam: 14, cor: C.corpo })
    + `<defs><clipPath id="cena"><rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="12"/></clipPath></defs><g clip-path="url(#cena)">${cena}</g>`;
  return svg(W, h, 'Arquitetura do Bit em 3D: WhatsApp e Discord entram pelo gateway, que entrega cada mensagem direto à API NestJS. A API usa MongoDB, pede imagens ao serviço de media, atualiza o PWA ao vivo e manda as respostas de volta ao gateway por filas do RabbitMQ.', corpo, CSS_3D);
}

function sugestoes() {
  const p = 36;
  const etapas = [
    ['Sugere', 'o membro manda pelo grupo ou pelo site', C.menta],
    ['IA avalia', 'lê o texto e o print e acha duplicatas', C.argila],
    ['Prioriza', 'viabilidade e impacto definem a fila', C.ouro],
    ['Entrega', 'o workflow de agentes implementa e testa', C.violeta],
    ['Avisa', 'sai no changelog e o autor é notificado', C.ceu],
  ];
  let corpo = txt(p, 40, 'BIT · FEITO COM A COMUNIDADE', { tam: 11, cor: C.menta, mono: true, peso: 700, ls: 2.5 })
    + txt(p, 68, 'Quem decide o que entra no Bit é a comunidade', { tam: 20, peso: 800 })
    + txt(p, 92, 'Cada sugestão passa por uma esteira, do grupo até o changelog.', { tam: 14.5, cor: C.corpo });
  const gap = 14;
  const we = (W - p * 2 - gap * 4) / 5;
  const yT = 122;
  const yS = 140;
  const hS = 146;
  const xIni = p + 24;
  const xFim = p + 4 * (we + gap) + 24;
  corpo += `<line x1="${xIni}" y1="${yT}" x2="${xFim}" y2="${yT}" stroke="${C.borda}" stroke-width="2"/>`
    + `<circle r="5" cy="${yT}" fill="${C.menta}" filter="url(#bs)"><animate attributeName="cx" values="${xIni};${xFim}" dur="5s" repeatCount="indefinite"/>`
    + `<animate attributeName="fill" values="${etapas.map((e) => e[2]).join(';')}" dur="5s" repeatCount="indefinite"/></circle>`
    + '<defs><filter id="bs" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  etapas.forEach(([tit, sub, cor], i) => {
    const x = p + i * (we + gap);
    corpo += `<g class="in" ${atraso(i, 0.2, 0.15)}>`
      + `<circle cx="${x + 24}" cy="${yT}" r="4" fill="${C.painel}" stroke="${cor}" stroke-width="2"/>`
      + `<rect x="${x}" y="${yS}" width="${we}" height="${hS}" rx="10" fill="${C.painel2}"/>`
      + `<rect x="${x}" y="${yS}" width="${we}" height="3" rx="1.5" fill="${cor}" fill-opacity=".7"/>`
      + `<circle cx="${x + 30}" cy="${yS + 34}" r="15" fill="${cor}" fill-opacity=".12" stroke="${cor}" stroke-opacity=".6" stroke-width="2"/>`
      + txt(x + 30, yS + 39.5, String(i + 1), { tam: 14, cor, peso: 800, ancora: 'middle' })
      + txt(x + 16, yS + 76, tit, { tam: 15.5, peso: 800 })
      + linhas(quebrar(sub, we - 30, 12), x + 16, yS + 96, 16, { tam: 12, cor: C.suave })
      + '</g>';
  });
  const yN = yS + hS + 18;
  const numeros = [
    ['4.288', 'sugestões recebidas', C.menta],
    ['2.294', 'avaliadas por IA', C.argila],
    ['1.330', 'viraram correção', C.ceu],
    ['740', 'viraram novidade', C.ouro],
  ];
  const wn = (W - p * 2 - 12 * 3) / 4;
  numeros.forEach(([n, r, cor], i) => {
    const x = p + i * (wn + 12);
    corpo += `<g class="in" ${atraso(i, 1, 0.12)}><rect x="${x}" y="${yN}" width="${wn}" height="72" rx="10" fill="${C.painel2}"/>`
      + `<rect x="${x}" y="${yN + 16}" width="3" height="40" rx="1.5" fill="${cor}"/>`
      + txt(x + 18, yN + 34, n, { tam: 26, cor, peso: 800 })
      + txt(x + 18, yN + 56, r, { tam: 12.5, cor: C.suave }) + '</g>';
  });
  const h = yN + 72 + 30;
  corpo += txt(W - p, h - 12, 'desde junho de 2025', { tam: 10.5, cor: C.apagado, mono: true, ancora: 'end' });
  return svg(W, h, 'Sugestões do Bit: a comunidade sugere pelo grupo ou pelo site, a IA avalia e acha duplicatas, as viáveis são priorizadas, o workflow de agentes entrega e o autor é avisado. 4.288 sugestões recebidas, 2.294 avaliadas por IA, 1.330 viraram correção e 740 viraram novidade, desde junho de 2025.', moldura(W, h, C.menta, { brilho: 'tl' }) + corpo);
}

function cartao({ cor, rotulo, titulo: tit, desc, chips: lista, selo, link, largo }, alturaMin = 0) {
  const w = largo ? W : 430;
  const p = 24;
  let corpo = txt(p, 36, rotulo, { tam: 11, cor, mono: true, peso: 700, ls: 2.5 })
    + txt(p, 70, tit, { tam: 24, peso: 800 });
  if (selo) {
    const s = pilula(0, 0, selo, cor, 10.5);
    corpo += pilula(w - p - s.w, 20, selo, cor, 10.5).svg;
  }
  const ld = quebrar(desc, w - p * 2, 14.5);
  corpo += linhas(ld, p, 100, 22, { tam: 14.5, cor: C.corpo });
  const yc = 100 + (ld.length - 1) * 22 + 26;
  const c = pilulas(lista, p, yc, w - p * 2, cor, 11);
  let h = yc + c.altura + (link ? 50 : 24);
  h = Math.max(h, alturaMin);
  corpo += c.svg;
  if (link) corpo += txt(w - p, h - 22, `${link} →`, { tam: 13.5, cor, peso: 700, ancora: 'end' });
  return svg(w, h, `${tit}: ${desc}`, moldura(w, h, cor) + corpo);
}

const DESTAQUES = {
  harness: {
    cor: C.argila, rotulo: 'IA · CLAUDE CODE', titulo: 'Harness de IA', selo: PUBLICADO.harness ? 'PÚBLICO' : 'EM BREVE',
    desc: 'O workflow de agentes com que o Bit evolui hoje: AGENTS.md, hooks que bloqueiam erros recorrentes, skills por domínio e subagentes que implementam e revisam.',
    chips: ['Claude Code', 'hooks', 'skills', 'subagentes', 'MCP'], link: PUBLICADO.harness ? 'ver repositório' : undefined,
  },
  ds: {
    cor: C.rosa, rotulo: 'FIRJAN · FRONT-END', titulo: 'Design System Firjan', selo: '137 COMPONENTES',
    desc: 'Biblioteca de componentes da Firjan em atomic design, com tokens do Figma, 685 histórias no Storybook e módulos de dashboard e de editor de páginas.',
    chips: ['Angular 21', 'Web Components', 'Storybook', 'Figma'],
  },
  studio: {
    cor: C.ouro, rotulo: 'FRONT-END · ANIMAÇÃO', titulo: 'BIT Studio', selo: 'PÚBLICO',
    desc: 'Rig 2D do mascote do Bit num SVG: deformação por malha, poses, expressões e exportação para Lottie, com testes visuais no Chrome.',
    chips: ['Angular', 'TypeScript', 'SVG', 'Lottie', 'CDP'], link: 'ver repositório',
  },
  alexa: {
    cor: C.violeta, rotulo: 'VOZ · CLAUDE', titulo: 'Alexa com Claude', selo: 'PÚBLICO',
    desc: 'Skill pessoal da Alexa que conversa com o Claude e vira pedidos de voz em issues do GitHub: pergunta o que falta, lê o resumo e só cria depois do sim.',
    chips: ['Node.js', 'AWS Lambda', 'API da Anthropic', 'OIDC'], link: 'ver repositório',
  },
};

const FIRJAN = [
  { cor: C.violeta, rotulo: 'NÚCLEO · ARQUITETURA', titulo: 'Desenvolvimento avançado', desc: 'Diretrizes de arquitetura, design, qualidade e segurança, code review e padrões para os times.', chips: ['arquitetura', 'code review', 'padrões', 'segurança'] },
  { cor: C.argila, rotulo: 'IA · TIME', titulo: 'IA no time', desc: 'Claude no desenvolvimento, agentes e servidores MCP, OCR de documentos e harness de IA.', chips: ['Claude', 'agentes', 'MCP', 'OCR'] },
  { cor: C.menta, rotulo: 'GOVERNANÇA', titulo: 'Governança de aplicações', desc: 'Inventário das aplicações de TI e suas integrações, observabilidade e conformidade na esteira.', chips: ['inventário', 'observabilidade', 'conformidade'] },
  { cor: C.ceu, rotulo: 'DEVOPS', titulo: 'Esteiras e infraestrutura', desc: 'Azure DevOps, esteiras dos portais em Drupal, Terraform e Kubernetes no AKS.', chips: ['Azure DevOps', 'Drupal', 'Terraform', 'AKS'] },
  { cor: C.rosa, rotulo: 'SISTEMAS', titulo: 'Sistemas corporativos', desc: 'APIs em Node e .NET 8 com front-ends Angular e Ionic.', chips: ['Node.js', '.NET 8', 'Angular', 'Ionic'], largo: true },
];

function rodape() {
  const w = 1200;
  const h = 150;
  const onda = (a, b) => `M0 ${a} C 200 ${a - 40} 400 ${a + 40} 600 ${a} S 1000 ${a - 40} 1200 ${a} V150 H0Z;M0 ${b} C 200 ${b + 30} 400 ${b - 50} 600 ${b} S 1000 ${b + 30} 1200 ${b - 10} V150 H0Z;M0 ${a} C 200 ${a - 40} 400 ${a + 40} 600 ${a} S 1000 ${a - 40} 1200 ${a} V150 H0Z`;
  const v1 = onda(72, 82);
  const v2 = onda(102, 106);
  const etapas = [['build', C.menta], ['testes', C.menta], ['deploy', C.menta]];
  let x = 420;
  let pipeline = '';
  etapas.forEach(([e, cor], i) => {
    pipeline += `<g class="in" ${atraso(i, 0.2, 0.35)}>${txt(x, 36, '✓', { tam: 15, cor, mono: true, peso: 700 })}${txt(x + 18, 36, e, { tam: 14, cor: C.suave, mono: true })}</g>`;
    x += 18 + largura(e, 14, true) + 26;
  });
  const corpo = `<defs><linearGradient id="w" x1="0" x2="1"><stop offset="0" stop-color="${C.ceu}"/><stop offset="1" stop-color="${C.argila}"/></linearGradient></defs>`
    + `<path fill="url(#w)" fill-opacity=".18" d="${v1.split(';')[0]}"><animate attributeName="d" dur="9s" repeatCount="indefinite" values="${v1}"/></path>`
    + `<path fill="url(#w)" fill-opacity=".35" d="${v2.split(';')[0]}"><animate attributeName="d" dur="7s" repeatCount="indefinite" values="${v2}"/></path>`
    + pipeline
    + `<g class="in" ${atraso(3, 0.2, 0.35)}>${txt(x, 36, '· obrigado pela visita', { tam: 14, mono: true })}<rect x="${x + largura('· obrigado pela visita', 14, true) + 6}" y="24" width="8" height="15" fill="${C.argila}" class="cursor"/></g>`;
  return svg(w, h, 'Obrigado pela visita', corpo);
}

const pecas = {
  header: cabecalho(),
  'title-about': titulo('01', [['Get-Sobre', C.texto]], 'SOBRE', C.ceu),
  'title-wins': titulo('02', [['Get-Trajetoria', C.texto]], 'TRAJETÓRIA', C.violeta),
  'title-projects': titulo('03', [['Get-Projetos', C.texto], [' -Destaque', C.suave]], 'PROJETOS', C.ouro),
  'title-firjan': titulo('04', [['Get-Projetos', C.texto], [' -Empresa ', C.suave], ['Firjan', C.argila]], 'NA FIRJAN', C.rosa),
  'title-stack': titulo('05', [['Get-Stack', C.texto]], 'TECNOLOGIAS', C.menta),
  'title-stats': titulo('06', [['Get-Atividade', C.texto], [' -Privados', C.suave]], 'ATIVIDADE', C.ceu),
  'title-contact': titulo('07', [['Send-Mensagem', C.texto]], 'CONTATO', C.argila),
  about: sobre(),
  wins: trajetoria(),
  certs: certificacoes(),
  'project-site': site(),
  'project-bit': bit(),
  'bit-3d': arquitetura(),
  'bit-sugestoes': sugestoes(),
  footer: rodape(),
};

const titleDe = (s) => /<title>([^<]*)<\/title>/.exec(s)[1];
const altura = (s) => Number(/height="(\d+(?:\.\d+)?)"/.exec(s)[1]);
const par = (a, b) => {
  const h = Math.max(altura(cartao(a)), altura(cartao(b)));
  return [cartao(a, h), cartao(b, h)];
};
function dupla([a, b]) {
  const h = altura(a);
  const dentro = (s, x) => s.replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg x="${x}" y="0"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img">\n`
    + `<title>${titleDe(a)} | ${titleDe(b)}</title>\n${dentro(a, 0)}${dentro(b, W - 430)}</svg>\n`;
}
pecas['projects-duo'] = dupla(par(DESTAQUES.harness, DESTAQUES.ds));
['a', 'b'].forEach((sufixo, k) => {
  pecas[`firjan-${sufixo}`] = dupla(par(FIRJAN[k * 2], FIRJAN[k * 2 + 1]));
});
pecas['firjan-c'] = cartao(FIRJAN[4]);
pecas['projects-duo-2'] = dupla(par(DESTAQUES.studio, DESTAQUES.alexa));

for (const [nome, conteudo] of Object.entries(pecas)) writeFileSync(join(SAIDA, `${nome}.svg`), conteudo);

const LINKS = {
  site: 'https://diegomello.me',
  linkedin: 'https://www.linkedin.com/in/diegofemello/',
  curriculo: 'https://github.com/diegofemello/diegofemello/raw/master/curriculo-diego-mello.pdf',
  bit: 'https://github.com/diegofemello/bit',
  harness: 'https://github.com/diegofemello/harness-claude',
  alexa: 'https://github.com/diegofemello/alexa-claude',
  studio: 'https://github.com/diegofemello/bit-studio',
  email: 'mailto:diegofemello@hotmail.com',
};

const linkBit = (conteudo) => (PUBLICADO.bit ? `<a href="${LINKS.bit}">${conteudo}</a>` : conteudo);
const img = (nome, largura = '100%') => `<img src="profile/${nome}.svg" width="${largura}" alt="${titleDe(pecas[nome] ?? `<title>${nome}</title>`)}" />`;
const badge = (rotulo, fundo, logo, corLogo, href, alt) => `<a href="${href}"><img src="https://img.shields.io/badge/${encodeURIComponent(rotulo)}-${fundo}?style=for-the-badge&logo=${logo}&logoColor=${corLogo}" alt="${alt}" /></a>`;

const readme = `<div align="center">

${img('header', '100%')}

<br/>

${badge('DIEGOMELLO.ME', '0e151b', 'astro', '38bdf8', LINKS.site, 'Portfólio em diegomello.me')} ${badge('LINKEDIN', '0e151b', 'linkedin', '38bdf8', LINKS.linkedin, 'LinkedIn')} ${badge('BAIXAR CURRÍCULO', '38bdf8', 'readdotcv', '080c10', LINKS.curriculo, 'Baixar currículo em PDF')}${PUBLICADO.bit ? ` ${badge('BIT', '0e151b', 'github', 'facc15', LINKS.bit, 'Estudo de caso do Bit')}` : ''} ${badge('E-MAIL', '0e151b', 'microsoftoutlook', 'f0915f', LINKS.email, 'E-mail')}

</div>

## ${img('title-about')}

<p align="center">
  ${img('about')}
</p>

## ${img('title-wins')}

<p align="center">
  ${img('wins')}
</p>
<p align="center">
  ${img('certs')}
</p>

## ${img('title-projects')}

<p align="center">
  <a href="${LINKS.site}">${img('project-site')}</a>
</p>
<p align="center">
  <a href="${LINKS.site}"><img src="profile/site-capturas.jpg" width="100%" alt="Capturas do diegomello.me: a abertura com o grafo de tecnologias, o capítulo do Bit com a arquitetura em 3D, o mergulho da órbita até o Rio de Janeiro à noite e a sala com objetos clicáveis" /></a>
</p>
<p align="center"><sub>Capturas do site publicado: abertura, capítulo do Bit, mergulho da órbita ao Rio e a sala. <a href="${LINKS.site}">Abrir diegomello.me →</a></sub></p>
<p align="center">
  ${linkBit(img('project-bit'))}
</p>
<p align="center">
  ${linkBit(img('bit-3d'))}
</p>
<p align="center">
  ${linkBit(img('bit-sugestoes'))}
</p>
<p align="center">
  ${img('projects-duo')}
</p>
${PUBLICADO.harness ? `<p align="center"><sub><a href="${LINKS.harness}">Harness de IA: ver o repositório →</a></sub></p>` : ''}
<p align="center">
  ${img('projects-duo-2')}
</p>
<p align="center"><sub><a href="${LINKS.studio}">BIT Studio: ver o repositório →</a> · <a href="${LINKS.alexa}">Alexa com Claude: ver o repositório →</a></sub></p>

## ${img('title-firjan')}

${['a', 'b', 'c'].map((s) => `<p align="center">\n  ${img(`firjan-${s}`)}\n</p>`).join('\n')}

<p align="center"><sub>Sistemas internos da Firjan: o código é privado.</sub></p>

## ${img('title-stack')}

<p align="center">
  <img src="https://skillicons.dev/icons?i=nodejs,nestjs,dotnet,cs,ts,js,angular,ionic,astro,threejs,py,r,mongodb,postgres,mysql,redis,rabbitmq,azure,aws,docker,kubernetes,terraform,githubactions,git,linux,figma&theme=dark&perline=13" alt="Node.js, NestJS, .NET, C#, TypeScript, JavaScript, Angular, Ionic, Astro, Three.js, Python, R, MongoDB, PostgreSQL, MySQL, Redis, RabbitMQ, Azure, AWS, Docker, Kubernetes, Terraform, GitHub Actions, Git, Linux e Figma" />
</p>

◆ **BACKEND**<br>
<kbd>Node.js</kbd> <kbd>NestJS</kbd> <kbd>.NET 8</kbd> <kbd>C#</kbd> <kbd>ASP.NET Core</kbd> <kbd>APIs REST</kbd> <kbd>microsserviços</kbd> <kbd>RabbitMQ</kbd> <kbd>JWT / OAuth2</kbd>

◆ **FRONT-END**<br>
<kbd>Angular</kbd> <kbd>TypeScript</kbd> <kbd>Ionic</kbd> <kbd>RxJS</kbd> <kbd>PWA</kbd> <kbd>Web Components</kbd> <kbd>Storybook</kbd> <kbd>SCSS</kbd> <kbd>Three.js</kbd> <kbd>Astro</kbd> <kbd>WebGL</kbd>

◆ **CLOUD E DEVOPS**<br>
<kbd>Azure</kbd> <kbd>Azure DevOps</kbd> <kbd>AKS / Kubernetes</kbd> <kbd>Docker</kbd> <kbd>Terraform</kbd> <kbd>Drupal</kbd> <kbd>GitHub Actions</kbd> <kbd>Application Insights</kbd>

◆ **DADOS**<br>
<kbd>MongoDB</kbd> <kbd>Cosmos DB</kbd> <kbd>PostgreSQL</kbd> <kbd>MySQL</kbd> <kbd>Redis</kbd> <kbd>Python</kbd> <kbd>R</kbd>

◆ **IA**<br>
<kbd>Claude</kbd> <kbd>Claude Code</kbd> <kbd>agentes</kbd> <kbd>MCP</kbd> <kbd>OCR</kbd>

## ${img('title-stats')}

<p align="center">
  <img src="profile/stats.svg" width="100%" alt="Estatísticas do GitHub, contando os repositórios privados" />
</p>
<p align="center">
  <img src="profile/heatmap-3d.svg" width="100%" alt="Contribuições do último ano em 3D: a altura de cada coluna é o número de contribuições do dia" />
</p>
<p align="center">
  <img src="profile/langs.svg" width="100%" alt="Linguagens mais usadas" />
</p>
<p align="center">
  <img src="profile/heatmap.svg" width="100%" alt="Contribuições no último ano" />
</p>

## ${img('title-contact')}

<div align="center">

<p><em>Aberto a conversas sobre arquitetura, .NET, Angular e IA aplicada.</em></p>

<a href="${LINKS.site}">diegomello.me</a> · <a href="${LINKS.linkedin}">LinkedIn</a> · <a href="${LINKS.email}">E-mail</a> · <a href="${LINKS.curriculo}">Currículo (PDF)</a> · <a href="https://github.com/diegofemello?tab=repositories">Repositórios</a>

<br/><br/>

${img('footer', '100%')}

</div>
`;

writeFileSync(join(RAIZ, 'README.md'), readme);
console.log(`${Object.keys(pecas).length} SVGs e README.md gerados`);
