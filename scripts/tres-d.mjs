import { C, txt } from './tema.mjs';

export function tom(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const canal = (v) => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f));
  const r = canal(n >> 16);
  const g = canal((n >> 8) & 255);
  const b = canal(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const r1 = (v) => Math.round(v * 10) / 10;

export function iso(ox, oy, u) {
  const p = (x, y, z = 0) => [ox + (x - y) * u * 0.866, oy + (x + y) * u * 0.5 - z * u];
  const poli = (pts, fill, extra = '') => `<polygon points="${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ')}" fill="${fill}"${extra}/>`;
  function caixa(x, y, w, d, h, cor, { aresta = true } = {}) {
    const topo = [p(x, y, h), p(x + w, y, h), p(x + w, y + d, h), p(x, y + d, h)];
    const dir = [p(x + w, y, 0), p(x + w, y + d, 0), p(x + w, y + d, h), p(x + w, y, h)];
    const esq = [p(x, y + d, 0), p(x + w, y + d, 0), p(x + w, y + d, h), p(x, y + d, h)];
    const contorno = aresta ? ` stroke="${tom(cor, 0.35)}" stroke-opacity=".55" stroke-width=".8" stroke-linejoin="round"` : '';
    return poli(esq, tom(cor, -0.45), contorno) + poli(dir, tom(cor, -0.65), contorno) + poli(topo, tom(cor, -0.05), contorno);
  }
  return { p, caixa, poli };
}

export function cenaArquitetura({ area, blocos, cabos, folgaRotulo = 56 }) {
  const unit = iso(0, 0, 1);
  const xs = [];
  const ys = [];
  for (const b of Object.values(blocos)) {
    for (const [x, y] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.d], [b.x + b.w, b.y + b.d]]) {
      for (const z of [0, b.h]) {
        const [sx, sy] = unit.p(x, y, z);
        xs.push(sx);
        ys.push(sy);
      }
    }
  }
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const u = Math.min(area.w / (maxX - minX), (area.h - folgaRotulo) / (maxY - minY));
  const ox = area.x - minX * u + (area.w - (maxX - minX) * u) / 2;
  const oy = area.y + folgaRotulo - minY * u;
  const { p, caixa } = iso(ox, oy, u);
  const centro = (b) => [b.x + b.w / 2, b.y + b.d / 2];
  let grade = '';
  for (let i = -2; i <= 22; i += 2) {
    const [a, b] = [p(i, -5), p(i, 10)];
    grade += `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`;
  }
  for (let j = -5; j <= 10; j += 2) {
    const [a, b] = [p(-2, j), p(22, j)];
    grade += `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`;
  }
  let fios = '';
  let pacotes = '';
  cabos.forEach(([de, para, cor], i) => {
    const [ax, ay] = centro(blocos[de]);
    const [bx, by] = centro(blocos[para]);
    const a = p(ax, ay, 0.05);
    const b = p(bx, by, 0.05);
    const caminho = `M${r1(a[0])} ${r1(a[1])} L${r1(b[0])} ${r1(b[1])}`;
    fios += `<path d="${caminho}" stroke="${cor}" stroke-opacity=".35" stroke-width="2" fill="none"/>`
      + `<path d="${caminho}" stroke="${cor}" stroke-width="2" fill="none" stroke-dasharray="3 9" class="fluxo"/>`;
    for (let k = 0; k < 2; k++) {
      pacotes += `<circle r="4" fill="${cor}" filter="url(#brilho)"><animateMotion dur="2.6s" begin="${(i * 0.37 + k * 1.3).toFixed(2)}s" repeatCount="indefinite" path="${caminho}"/></circle>`;
    }
  });
  const ordem = Object.values(blocos).sort((a, b) => (a.x + a.w + a.y + a.d) - (b.x + b.w + b.y + b.d));
  let solidos = '';
  let rotulos = '';
  ordem.forEach((b, i) => {
    solidos += `<g class="sobe" style="animation-delay:${(0.1 + i * 0.12).toFixed(2)}s">${caixa(b.x, b.y, b.w, b.d, b.h, b.cor)}</g>`;
    const [cx, cy] = centro(b);
    const [tx, ty] = p(cx, cy, b.h);
    const lr = Math.max(b.nome.length * 13.5 * 0.56, b.sub.length * 10.5 * 0.6) + 18;
    rotulos += `<g class="in" style="animation-delay:${(0.6 + i * 0.12).toFixed(2)}s">`
      + `<line x1="${r1(tx)}" y1="${r1(ty - 4)}" x2="${r1(tx)}" y2="${r1(ty - 20)}" stroke="${b.cor}" stroke-opacity=".6"/>`
      + `<rect x="${r1(tx - lr / 2)}" y="${r1(ty - 58)}" width="${r1(lr)}" height="38" rx="7" fill="${C.fundo}" fill-opacity=".82" stroke="${b.cor}" stroke-opacity=".35"/>`
      + `<circle cx="${r1(tx)}" cy="${r1(ty - 4)}" r="2.5" fill="${b.cor}"/>`
      + txt(tx, ty - 42, b.nome, { tam: 13.5, peso: 700, ancora: 'middle' })
      + txt(tx, ty - 27, b.sub, { tam: 10.5, cor: b.cor, mono: true, ancora: 'middle' })
      + '</g>';
  });
  const defs = '<defs><filter id="brilho" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  return defs + `<g stroke="${C.borda}" stroke-opacity=".7" stroke-width=".8">${grade}</g>` + fios + pacotes + solidos + rotulos;
}

export function tesserato({ cx, cy, escala, quadros = 72, dur = 14 }) {
  const vertices = [];
  for (let i = 0; i < 16; i++) vertices.push([0, 1, 2, 3].map((b) => ((i >> b) & 1 ? 1 : -1)));
  const arestas = [];
  for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) if (!((i >> b) & 1)) arestas.push([i, i | (1 << b)]);
  const quadrosD = [];
  for (let f = 0; f < quadros; f++) {
    const t = (f / quadros) * Math.PI * 2;
    const pts = vertices.map(([x, y, z, w]) => {
      let [x1, w1] = [x * Math.cos(t) - w * Math.sin(t), x * Math.sin(t) + w * Math.cos(t)];
      let [y1, z1] = [y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)];
      const k4 = 1 / (2.6 - w1);
      let [x3, y3, z3] = [x1 * k4, y1 * k4, z1 * k4];
      const inc = 0.55;
      [y3, z3] = [y3 * Math.cos(inc) - z3 * Math.sin(inc), y3 * Math.sin(inc) + z3 * Math.cos(inc)];
      const rot = t + 0.4;
      [x3, z3] = [x3 * Math.cos(rot) - z3 * Math.sin(rot), x3 * Math.sin(rot) + z3 * Math.cos(rot)];
      const k3 = 1 / (3.2 - z3);
      return [cx + x3 * k3 * escala, cy + y3 * k3 * escala];
    });
    quadrosD.push(arestas.map(([a, b]) => `M${r1(pts[a][0])} ${r1(pts[a][1])}L${r1(pts[b][0])} ${r1(pts[b][1])}`).join(''));
  }
  quadrosD.push(quadrosD[0]);
  return `<defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ceu}"/><stop offset="1" stop-color="${C.argila}"/></linearGradient></defs>`
    + `<path d="${quadrosD[0]}" fill="none" stroke="url(#tg)" stroke-width="1.6" stroke-linecap="round" opacity=".95">`
    + `<animate attributeName="d" dur="${dur}s" repeatCount="indefinite" values="${quadrosD.join(';')}"/></path>`;
}
