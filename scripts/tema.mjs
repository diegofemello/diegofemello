export const C = {
  fundo: '#080c10',
  painel: '#0e151b',
  painel2: '#131d25',
  borda: '#1f2c36',
  texto: '#e8eef2',
  corpo: '#b4c2cc',
  suave: '#7f919e',
  apagado: '#3a4a56',
  ceu: '#38bdf8',
  argila: '#f0915f',
  ouro: '#facc15',
  violeta: '#a78bfa',
  rosa: '#fb7185',
  menta: '#34d399',
};

export const SANS = "'Segoe UI',Inter,Roboto,'Helvetica Neue',Arial,sans-serif";
export const MONO = "'JetBrains Mono','Cascadia Code',Consolas,'SF Mono',Menlo,monospace";
export const W = 880;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const largura = (s, tam, mono = false) => String(s).length * tam * (mono ? 0.6 : 0.53);
export const numero = (n) => n.toLocaleString('pt-BR');

export function quebrar(texto, max, tam) {
  const linhas = [];
  let atual = '';
  for (const p of texto.split(' ')) {
    const t = atual ? `${atual} ${p}` : p;
    if (largura(t, tam) > max && atual) {
      linhas.push(atual);
      atual = p;
    } else atual = t;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

export function txt(x, y, s, { tam = 15, cor = C.texto, mono = false, peso = 400, ancora = 'start', ls = 0, extra = '' } = {}) {
  return `<text x="${x}" y="${y}" font-family="${mono ? MONO : SANS}" font-size="${tam}" font-weight="${peso}" fill="${cor}"`
    + `${ancora !== 'start' ? ` text-anchor="${ancora}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''}${extra ? ` ${extra}` : ''}>${esc(s)}</text>`;
}

export function linhas(lista, x, y, entre, opts) {
  return lista.map((l, i) => txt(x, y + i * entre, l, opts)).join('');
}

export function pilula(x, y, rotulo, cor, tam = 11.5) {
  const w = largura(rotulo, tam, true) + 22;
  return {
    w,
    svg: `<rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="${cor}" fill-opacity=".12" stroke="${cor}" stroke-opacity=".45"/>`
      + txt(x + w / 2, y + 16.5, rotulo, { tam, cor, mono: true, peso: 600, ancora: 'middle' }),
  };
}

export function pilulas(lista, x, y, max, cor, tam = 11.5) {
  let cx = x;
  let cy = y;
  let out = '';
  lista.forEach((item, i) => {
    const [rotulo, c] = Array.isArray(item) ? item : [item, typeof cor === 'function' ? cor(i) : cor];
    const w = largura(rotulo, tam, true) + 22;
    if (cx + w > x + max && cx > x) {
      cx = x;
      cy += 32;
    }
    out += pilula(cx, cy, rotulo, c, tam).svg;
    cx += w + 8;
  });
  return { svg: out, altura: cy - y + 24 };
}

export const CSS_BASE = '.in{animation:in .7s cubic-bezier(.2,.7,.2,1) both}'
  + '@keyframes in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'
  + '.pulso{animation:pulso 1.8s ease-in-out infinite}@keyframes pulso{50%{opacity:.25}}'
  + '.cursor{animation:cursor 1.1s steps(1) infinite}@keyframes cursor{50%{opacity:0}}'
  + '@media (prefers-reduced-motion: reduce){*{animation:none!important}}';

export function svg(w, h, titulo, corpo, css = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">\n`
    + `<title>${esc(titulo)}</title>\n<style>${CSS_BASE}${css}</style>\n${corpo}\n</svg>\n`;
}

let seq = 0;
export function moldura(w, h, cor, { brilho = 'tr', faixa = true } = {}) {
  const id = `m${++seq}`;
  const [cx, cy] = { tr: [1, 0], tl: [0, 0], br: [1, 1], bl: [0, 1] }[brilho];
  return `<defs><radialGradient id="${id}g" cx="${cx}" cy="${cy}" r=".9"><stop offset="0" stop-color="${cor}" stop-opacity=".16"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="${id}f" x1="0" x2="1"><stop offset="0" stop-color="${cor}" stop-opacity="0"/><stop offset=".5" stop-color="${cor}"/><stop offset="1" stop-color="${cor}" stop-opacity="0"/></linearGradient>`
    + `<clipPath id="${id}c"><rect width="${w}" height="${h}" rx="12"/></clipPath></defs>`
    + `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${C.painel}" stroke="${C.borda}"/>`
    + `<rect width="${w}" height="${h}" rx="12" fill="url(#${id}g)"/>`
    + (faixa ? `<g clip-path="url(#${id}c)"><rect x="-180" y="0" width="180" height="3" fill="url(#${id}f)"><animate attributeName="x" values="-180;${w};${w}" keyTimes="0;.6;1" dur="${(4 + w / 400).toFixed(1)}s" repeatCount="indefinite"/></rect></g>` : '');
}

export function cantos(w, h, cor = C.borda) {
  return `<path d="M10 24 V10 H24 M${w - 24} 10 H${w - 10} V24 M10 ${h - 24} V${h - 10} H24 M${w - 24} ${h - 10} H${w - 10} V${h - 24}" fill="none" stroke="${cor}" stroke-width="1.5"/>`;
}

export function atraso(i, base = 0.15, passo = 0.12) {
  return `style="animation-delay:${(base + i * passo).toFixed(2)}s"`;
}
