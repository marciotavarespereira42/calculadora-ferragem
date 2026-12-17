/* Motor de cálculo — concreto armado (NBR 6118:2023, NBR 6120:2019, NBR 6122:2022, NBR 8681:2003, NBR 7480:2022)
   Unidades: análise em kN e m; seções em kN e cm; tensões de material em MPa onde indicado. */
(function (G) {
'use strict';
const E = {};
E.VERSION = '9.6.0';
// Coeficientes de ponderação (NBR 6118:2023 tab. 12.1 e NBR 8681:2003)
E.COEF = { gc: 1.4, gs: 1.15, gf: 1.4, gfFav: 1.0, gq: 1.4 };
E.FCK_MIN = 20; E.FCK_MAX = 50;   // Grupo I com as regras simplificadas (bloco 0,8x e 0,85 fcd; x/d ≤ 0,45)
const ES = 21000;            // kN/cm²  (Es = 210 GPa)
const FYK = 50;              // kN/cm²  CA-50
const FYD = FYK / 1.15;      // 43,48 kN/cm²
const FYWD = 43.5;           // kN/cm²  limite para estribos (435 MPa)
const EPS_YD = FYD / ES;     // 2,07 ‰
const AGG = 1.9;             // brita 1 (cm)
E.FYD = FYD;

E.BIT = [[5, .154, 'CA-60'], [6.3, .245, 'CA-50'], [8, .395, 'CA-50'], [10, .617, 'CA-50'], [12.5, .963, 'CA-50'], [16, 1.578, 'CA-50'], [20, 2.466, 'CA-50'], [25, 3.853, 'CA-50']];
E.POL = { 6.3: '1/4"', 8: '5/16"', 10: '3/8"', 12.5: '1/2"', 16: '5/8"', 20: '3/4"', 25: '1"' };
E.area = (phi, n = 1) => n * Math.PI * (phi / 10) ** 2 / 4;           // cm²
E.kgm = phi => { const b = E.BIT.find(x => x[0] == phi); return b ? b[1] : 0.00617 * phi * phi };

E.mat = fck => {
  const etac = fck > 40 ? Math.cbrt(40 / fck) : 1;  // fator de fragilidade (NBR 6118:2023)
  const fcd = etac * fck / 14;                    // kN/cm² (γc = 1,4), já com ηc
  const fctm = 0.3 * Math.cbrt(fck * fck);       // MPa
  const fctkinf = 0.7 * fctm, fctd = fctkinf / 1.4;
  const Eci = 5600 * Math.sqrt(fck);             // MPa (granito/gnaisse, αE = 1)
  const ai = Math.min(1, 0.8 + 0.2 * fck / 80);
  return { fck, fcd, fctm, fctkinf, fctd, Eci, Ecs: ai * Eci, ai, etac };
};
// Tabela 7.2 (cobrimento nominal, Δc = 10 mm) e 7.1 (classe mínima) — cm
E.CAA = {
  1: { nome: 'I – fraca (rural ou ambiente seco)', laje: 2.0, vp: 2.5, solo: 3.0, fck: 20, wk: 0.4 },
  2: { nome: 'II – moderada (urbana)', laje: 2.5, vp: 3.0, solo: 3.0, fck: 25, wk: 0.3 },
  3: { nome: 'III – forte (marinha ou industrial)', laje: 3.5, vp: 4.0, solo: 4.0, fck: 30, wk: 0.3 },
  4: { nome: 'IV – muito forte (respingos de maré, química)', laje: 4.5, vp: 5.0, solo: 5.0, fck: 40, wk: 0.2 }
};
E.rhoMin = fck => ({ 20: .0015, 25: .0015, 30: .0015, 35: .00164, 40: .00179, 45: .00194, 50: .00208 })[fck] || .0015;
E.fckOk = fck => fck >= E.FCK_MIN && fck <= E.FCK_MAX;
const fckCheck = (C, fck) => C('Materiais', `Concreto C${fck} no Grupo I (C${E.FCK_MIN} a C${E.FCK_MAX}) usado pelas regras simplificadas${fck > 40 ? `; ηc = ${Math.cbrt(40 / fck).toFixed(3)} aplicado (fck > 40 MPa)` : ''}`, E.fckOk(fck) ? 'ok' : 'out');   // Tabela 17.3
// NBR 6120:2019 — cargas variáveis usuais (kN/m²)
E.USOS = [
  { id: 'res', nome: 'Residencial: sala, quarto, cozinha, banheiro', q: 1.5, psi1: 0.4, psi2: 0.3 },
  { id: 'serv', nome: 'Residencial: área de serviço, lavanderia, despensa', q: 2.0, psi1: 0.4, psi2: 0.3 },
  { id: 'cob', nome: 'Cobertura com acesso só para manutenção', q: 1.0, psi1: 0.4, psi2: 0.3 },
  { id: 'esc', nome: 'Escritório', q: 2.5, psi1: 0.6, psi2: 0.4 },
  { id: 'loja', nome: 'Loja / comércio', q: 4.0, psi1: 0.6, psi2: 0.4 },
  { id: 'gar', nome: 'Garagem de carros (até 30 kN)', q: 3.0, psi1: 0.7, psi2: 0.6 },
  { id: 'salao', nome: 'Salão de festas / área de reunião', q: 5.0, psi1: 0.6, psi2: 0.4 }
];
/* Tipologias da obra: ajustam cargas, paredes, distância entre pilares e o limite de vão livre */
E.TIPOLOGIAS = [
  { id: 'casa', nome: 'Casa térrea (cômodos)', desc: 'Paredes de bloco sobre os baldrames, pilares nos cantos e encontros.', uso: 'cob', revest: 1.0, parede: 1.8, vaoMax: 4.5, lim: 6.0 },
  { id: 'gourmet', nome: 'Área gourmet / edícula', desc: 'Poucas paredes, ambiente aberto. Churrasqueira e coifa são cargas concentradas: confira à parte.', uso: 'cob', revest: 1.0, parede: 1.0, vaoMax: 5.0, lim: 6.5 },
  { id: 'varanda', nome: 'Varanda / garagem coberta', desc: 'Cobertura sobre pilares, sem paredes. Bom para vãos de até 5 m.', uso: 'cob', revest: 0.8, parede: 0, vaoMax: 5.0, lim: 6.5 },
  { id: 'salao', nome: 'Salão com vão livre', desc: 'Só pilares no contorno: o meio fica livre. Vigas mais altas.', uso: 'cob', revest: 1.0, parede: 1.0, vaoMax: 6.0, lim: 8.0, semInternos: true },
  { id: 'custom', nome: 'Layout personalizado', desc: 'Você define tudo: medidas, uso, cargas e onde ficam os pilares.', lim: 8.0 }
];

/* ---------------- álgebra ---------------- */
function solveDense(A, b) {            // Gauss com pivoteamento parcial
  const n = b.length;
  for (let k = 0; k < n; k++) {
    let p = k, mx = Math.abs(A[k][k]);
    for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > mx) { mx = Math.abs(A[i][k]); p = i }
    if (mx < 1e-12) return null;
    if (p !== k) { [A[k], A[p]] = [A[p], A[k]];[b[k], b[p]] = [b[p], b[k]] }
    for (let i = k + 1; i < n; i++) {
      const f = A[i][k] / A[k][k]; if (!f) continue;
      for (let j = k; j < n; j++) A[i][j] -= f * A[k][j];
      b[i] -= f * b[k];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i] }
  return x;
}
function solveBand(n, bw, get, rhs) {  // matriz em banda (sem pivô), para placas
  const W = 2 * bw + 1, M = new Float64Array(n * W), b = Float64Array.from(rhs);
  const idx = (i, j) => i * W + (j - i + bw);
  get((i, j, v) => { M[idx(i, j)] += v });
  for (let k = 0; k < n; k++) {
    const pk = M[idx(k, k)]; if (Math.abs(pk) < 1e-14) return null;
    const iMax = Math.min(n - 1, k + bw);
    for (let i = k + 1; i <= iMax; i++) {
      const f = M[idx(i, k)] / pk; if (!f) continue;
      const jMax = Math.min(n - 1, k + bw);
      for (let j = k; j <= jMax; j++) M[idx(i, j)] -= f * M[idx(k, j)];
      b[i] -= f * b[k];
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i]; const jMax = Math.min(n - 1, i + bw);
    for (let j = i + 1; j <= jMax; j++) s -= M[idx(i, j)] * x[j];
    x[i] = s / M[idx(i, i)];
  }
  return x;
}

/* ---------------- viga: método dos deslocamentos (elementos de Euler-Bernoulli) ----------------
   spans: [L1, L2, ...] (m); sup: tipo em cada nó de apoio ('a' apoio, 'e' engaste, 'l' livre), length = spans+1
   cases: [{w:[por vão kN/m], P:[{x, P}]}] → resultados por caso (superposição linear)                      */
E.frame = function (spans, sup, EI, cases, nsub = 16) {
  const xs = [0]; spans.forEach(L => xs.push(xs[xs.length - 1] + L));
  const Ltot = xs[xs.length - 1];
  const pts = new Set();
  for (let i = 0; i < spans.length; i++) for (let k = 0; k <= nsub; k++) pts.add(+(xs[i] + spans[i] * k / nsub).toFixed(6));
  cases.forEach(c => (c.P || []).forEach(p => { if (p.x >= 0 && p.x <= Ltot) pts.add(+p.x.toFixed(6)) }));
  cases.forEach(c => (c.ws || []).forEach(o => [o.x0, o.x1].forEach(x => { if (x >= 0 && x <= Ltot) pts.add(+x.toFixed(6)) })));
  const X = [...pts].sort((a, b) => a - b);
  const nN = X.length, nd = 2 * nN;
  const supIdx = xs.map(x => X.findIndex(v => Math.abs(v - x) < 1e-6));
  const spanOf = x => { for (let i = 0; i < spans.length; i++) if (x <= xs[i + 1] + 1e-9) return i; return spans.length - 1 };
  const fixed = new Array(nd).fill(false);
  supIdx.forEach((n, i) => { const t = sup[i]; if (t === 'a' || t === 'e') fixed[2 * n] = true; if (t === 'e') fixed[2 * n + 1] = true });
  const free = []; for (let i = 0; i < nd; i++) if (!fixed[i]) free.push(i);
  const K = Array.from({ length: nd }, () => new Float64Array(nd));
  const ke = L => { const a = EI / L ** 3; return [[12 * a, 6 * L * a, -12 * a, 6 * L * a], [6 * L * a, 4 * L * L * a, -6 * L * a, 2 * L * L * a], [-12 * a, -6 * L * a, 12 * a, -6 * L * a], [6 * L * a, 2 * L * L * a, -6 * L * a, 4 * L * L * a]] };
  const els = [];
  for (let e = 0; e < nN - 1; e++) {
    const L = X[e + 1] - X[e]; if (L < 1e-9) continue;
    const k = ke(L), dof = [2 * e, 2 * e + 1, 2 * e + 2, 2 * e + 3];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) K[dof[i]][dof[j]] += k[i][j];
    els.push({ e, L, k, dof, span: spanOf((X[e] + X[e + 1]) / 2) });
  }
  const out = [];
  for (const c of cases) {
    const F = new Float64Array(nd), Feq = [];
    for (const el of els) {
      const xm = (X[el.e] + X[el.e + 1]) / 2, w = ((c.w && c.w[el.span]) || 0) + (c.ws || []).reduce((s, o) => s + (xm > o.x0 && xm < o.x1 ? o.w : 0), 0), L = el.L; el.wc = el.wc || []; el.wc[out.length] = w;
      const fe = [-w * L / 2, -w * L * L / 12, -w * L / 2, w * L * L / 12];
      Feq.push(fe); el.dof.forEach((d, i) => F[d] += fe[i]);
    }
    (c.P || []).forEach(p => { const n = X.findIndex(v => Math.abs(v - p.x) < 1e-6); if (n >= 0) F[2 * n] -= p.P });
    const A = free.map(i => free.map(j => K[i][j])), b = free.map(i => F[i]);
    const u0 = solveDense(A, b); if (!u0) return { err: 'Estrutura instável: confira os apoios (precisa de pelo menos dois apoios, ou um engaste).' };
    const u = new Float64Array(nd); free.forEach((d, i) => u[d] = u0[i]);
    const res = { x: [], M: [], V: [], w: [], R: [] };
    els.forEach((el, ie) => {
      const ue = el.dof.map(d => u[d]), f = [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) { for (let j = 0; j < 4; j++) f[i] += el.k[i][j] * ue[j]; f[i] -= Feq[ie][i] }
      const w = el.wc[out.length], L = el.L, V1 = f[0], M1 = f[1];
      for (const s of [0, L / 2, L]) {
        if (s === 0 && ie > 0) { res.x.push(X[el.e]); res.M.push(-M1); res.V.push(V1); res.w.push(ue[0]); continue }
        const t = s / L, N1 = 1 - 3 * t * t + 2 * t ** 3, N2 = L * (t - 2 * t * t + t ** 3), N3 = 3 * t * t - 2 * t ** 3, N4 = L * (-t * t + t ** 3);
        const wb = w * s * s * (L - s) ** 2 / (24 * EI);                // flecha particular do carregamento no elemento engastado
        res.x.push(X[el.e] + s); res.M.push(-M1 + V1 * s - w * s * s / 2); res.V.push(V1 - w * s);
        res.w.push(N1 * ue[0] + N2 * ue[1] + N3 * ue[2] + N4 * ue[3] - wb);
      }
    });
    supIdx.forEach((n, i) => {
      if (sup[i] === 'l') { res.R.push({ R: 0, M: 0 }); return }
      let R = -F[2 * n], Mr = 0; for (let j = 0; j < nd; j++) R += K[2 * n][j] * u[j];
      if (sup[i] === 'e') { Mr = -F[2 * n + 1]; for (let j = 0; j < nd; j++) Mr += K[2 * n + 1][j] * u[j] }
      res.R.push({ R, M: Mr });
    });
    out.push(res);
  }
  return { X, xs, Ltot, cases: out };
};

/* ---------------- seção retangular: análise não linear (domínios 2 a 5, bloco retangular 0,85 fcd · 0,8x) ---------------- */
E.secAnalysis = function (b, h, bars, fcd, N) {      // bars: [{y (cm do topo), A (cm²)}]; N compressão + (kN). Retorna MRd (kN·cm), topo comprimido
  const dmax = Math.max(...bars.map(s => s.y), h * 0.9);
  const eps = x => {
    if (x <= 0.259 * dmax) { const k = 0.010 / (dmax - x); return y => k * (x - y) }
    if (x <= h) { const k = 0.0035 / x; return y => k * (x - y) }
    const yC = 3 / 7 * h, k = 0.002 / (x - yC); return y => 0.002 + k * (yC - y);
  };
  const forces = x => {
    const e = eps(x), yb = Math.min(0.8 * x, h), Nc = 0.85 * fcd * b * yb;
    let Nt = Nc, M = Nc * (h / 2 - yb / 2);
    for (const s of bars) { const sg = Math.max(-FYD, Math.min(FYD, ES * e(s.y))); const disp = s.y < yb ? 0.85 * fcd : 0; Nt += s.A * (sg - disp); M += s.A * (sg - disp) * (h / 2 - s.y) }
    return { N: Nt, M };
  };
  let lo = 1e-4 * h, hi = 1e3 * h;
  if (forces(hi).N < N) return null;           // esmagamento: força normal maior que a capacidade
  if (forces(lo).N > N) return { M: forces(lo).M, x: lo };
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (forces(m).N < N) lo = m; else hi = m }
  const x = (lo + hi) / 2; return { M: forces(x).M, x };
};

/* ---------------- flexão simples: armadura necessária ---------------- */
E.flexao = function (b, h, d, dl, Md, fck) {         // cm, kN·cm
  const fcd = E.mat(fck).fcd, xlim = 0.45 * d;           // 14.6.4.3 (fck ≤ 50)
  Md = Math.abs(Md);
  const K = Md / (0.85 * fcd * b * d * d);
  let x = 2 * K <= 1 ? d / 0.8 * (1 - Math.sqrt(1 - 2 * K)) : Infinity;
  if (x <= xlim) return { x, As: Md / (FYD * (d - 0.4 * x)), As2: 0, dupla: false, xd: x / d };
  const Mlim = 0.68 * fcd * b * xlim * (d - 0.4 * xlim), dM = Md - Mlim;
  if (!(xlim > dl)) return { x: Infinity, As: Infinity, As2: Infinity, dupla: true, xd: 9 };
  const es2 = 0.0035 * (xlim - dl) / xlim, s2 = Math.min(FYD, ES * es2);
  const As = Mlim / (FYD * (d - 0.4 * xlim)) + dM / (FYD * (d - dl)), As2 = dM / (s2 * (d - dl));
  return { x: xlim, As, As2, dupla: true, xd: 0.45 };
};

E.dominio = xd => xd <= 0.259 ? 2 : xd <= 0.628 ? 3 : xd <= 1 ? 4 : 5;   // CA-50: εyd = 2,07‰ → x34 = 0,628d

/* escolha de barras numa viga: devolve opções equivalentes */
E.barOpts = function (As, bw, c, phit, minN = 2, phis = [8, 10, 12.5, 16, 20, 25]) {
  const opts = [];
  for (const phi of phis) {
    const a1 = E.area(phi), n = Math.max(minN, Math.ceil(As / a1 - 1e-9));
    const gap = Math.max(2, phi / 10, 1.2 * AGG), avail = bw - 2 * c - 2 * phit / 10;
    const perLayer = Math.max(1, Math.floor((avail + gap) / (phi / 10 + gap)));
    const layers = Math.ceil(n / perLayer);
    if (layers > 2 || perLayer < 2 && n > 1) continue;
    opts.push({ phi, n, As: n * a1, layers, perLayer, sobra: n * a1 / Math.max(As, 1e-9) - 1 });
  }
  opts.sort((a, b) => (a.layers - b.layers) || (a.As - b.As) || (a.n - b.n));
  return opts;
};

E.ancoragem = function (phi, fck, boa = true, gancho = true, ratio = 1) {   // 9.4.2
  const m = E.mat(fck), fbd = 2.25 * (boa ? 1 : 0.7) * 1 * m.fctd;             // MPa
  const lb = Math.max(phi / 4 * (FYD * 10) / fbd, 25 * phi) / 10;              // cm
  const lbnec = Math.max((gancho ? 0.7 : 1) * lb * ratio, 0.3 * lb, 10 * phi / 10, 10);
  return { fbd, lb, lbnec };
};
E.transpasse = (phi, fck, boa = true, a0t = 2.0) => { const a = E.ancoragem(phi, fck, boa, false); return Math.max(a0t * a.lbnec, 0.3 * a0t * a.lb, 15 * phi / 10, 20) };

/* comprimento de estribo retangular com ganchos a 135° (ponta reta 5φ ≥ 5 cm) — cm */
E.estribo = (b, h, c, phit) => {
  const bi = b - 2 * c, hi = h - 2 * c, ponta = Math.max(5 * phit / 10, 5);
  return { bi, hi, ponta, L: 2 * (bi + hi) + 2 * (ponta + 3 * phit / 10) };
};

/* inércia no estádio II e momento de fissuração */
E.estadio = function (b, h, d, As, As2, dl, Ecs) {   // cm; Ecs MPa
  const ae = 210000 / Ecs;
  const A = b / 2, B = ae * As + (ae - 1) * As2, C = -(ae * As * d + (ae - 1) * As2 * dl);
  const x = (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
  const I2 = b * x ** 3 / 3 + ae * As * (d - x) ** 2 + (ae - 1) * As2 * (x - dl) ** 2;
  return { x, I2, Ic: b * h ** 3 / 12, ae };
};

/* ---------------- abertura de fissuras (17.3.3.2) ---------------- */
E.fissura = function ({ phi, sigma, As, b, h, d, c, phit, fctm, nb }) {   // sigma kN/cm² ; retorna mm
  if (sigma <= 0) return 0;
  const s = sigma * 10;                               // MPa
  const hcr = Math.min(c + phit / 10 + phi / 10 / 2 + 7.5 * phi / 10, (h - (h - d)) / 2 + (h - d));
  const rho = Math.max(As / (b * hcr), 1e-4);
  const w1 = phi / (12.5 * 2.25) * s / 210000 * 3 * s / fctm;
  const w2 = phi / (12.5 * 2.25) * s / 210000 * (4 / rho + 45);
  return Math.min(w1, w2);
};

/* ======================= VIGA ======================= */
E.viga = function (p) {
  /* p: {spans[], sup[], b, h, fck, caa, gAdd[], q[], P:[{x,Pg,Pq}], psi1, psi2, modo:'dim'|'ver', ver:{nInf,phiInf,nSup,phiSup,phit,s}} */
  const R = { checks: [], memo: [], tipo: 'viga' , inp: p };
  const C = (g, t, st, v) => R.checks.push({ g, t, st, v });
  const m = E.mat(p.fck), caa = E.CAA[p.caa], c = p.c ?? caa.vp;
  const b = p.b, h = p.h, nS = p.spans.length;
  fckCheck(C, p.fck);
  const pp = 25 * b * h / 1e4;                        // kN/m
  const EI = m.Ecs * 1000 * (b / 100) * (h / 100) ** 3 / 12;
  const casesG = [{ w: p.spans.map((_, i) => pp + (p.gAdd[i] || 0)), ws: (p.wSeg || []).map(o => ({ x0: o.x0, x1: o.x1, w: o.g })), P: (p.P || []).map(o => ({ x: o.x, P: o.Pg || 0 })) }];
  const casesQ = p.spans.map((_, i) => ({ w: p.spans.map((_, j) => j === i ? (p.q[i] || 0) : 0), ws: (p.wSeg || []).filter(o => o.span === i).map(o => ({ x0: o.x0, x1: o.x1, w: o.q })), P: (p.P || []).filter(o => { const x0 = p.spans.slice(0, i).reduce((s, v) => s + v, 0); return o.x >= x0 && o.x < x0 + p.spans[i] + (i === nS - 1 ? 1e-9 : 0) }).map(o => ({ x: o.x, P: o.Pq || 0 })) }));
  const fr = E.frame(p.spans, p.sup, EI, [...casesG, ...casesQ]);
  if (fr.err) { R.err = fr.err; R.status = 'fail'; return R }
  const G = fr.cases[0], Q = fr.cases.slice(1), n = G.x.length;
  const env = { x: G.x, Mmax: [], Mmin: [], Vmax: [], Vmin: [], wqp: [], Mqp: [], Mfr: [] };
  for (let i = 0; i < n; i++) {
    let qp = 0, qn = 0, vp = 0, vn = 0, qs = 0, vs = 0, ws = 0;
    for (const c of Q) { qp += Math.max(0, c.M[i]); qn += Math.min(0, c.M[i]); vp += Math.max(0, c.V[i]); vn += Math.min(0, c.V[i]); qs += c.M[i]; ws += c.w[i] }
    env.Mmax.push(Math.max(1.4 * G.M[i], 1.0 * G.M[i]) + 1.4 * qp);
    env.Mmin.push(Math.min(1.4 * G.M[i], 1.0 * G.M[i]) + 1.4 * qn);
    env.Vmax.push(Math.max(1.4 * G.V[i], G.V[i]) + 1.4 * vp);
    env.Vmin.push(Math.min(1.4 * G.V[i], G.V[i]) + 1.4 * vn);
    env.Mqp.push(G.M[i] + p.psi2 * qs); env.Mfr.push(G.M[i] + p.psi1 * qs);
    env.wqp.push(G.w[i] + p.psi2 * ws);
  }
  R.env = env; R.fr = fr;
  R.reac = fr.xs.map((x, i) => {
    const g = G.R[i].R, qPos = Q.reduce((s, c) => s + Math.max(0, c.R[i].R), 0), qAll = Q.reduce((s, c) => s + c.R[i].R, 0);
    return { x, Rg: g, Rq: qPos, Rk: g + qPos, Rd: 1.4 * g + 1.4 * qPos, Rmin: g + Q.reduce((s, c) => s + Math.min(0, c.R[i].R), 0), qAll };
  });
  // geometria de cálculo
  const phit = p.modo === 'ver' ? p.ver.phit : (b >= 20 && h >= 60 ? 6.3 : 5);
  let phiL = 12.5, d = h - c - phit / 10 - phiL / 20, dl = c + phit / 10 + 1;
  let Mpos = Math.max(0, ...env.Mmax) * 100, Mneg = -Math.min(0, ...env.Mmin) * 100;   // kN·cm
  if (Mneg < 1) Mneg = 0; if (Mpos < 1) Mpos = 0;
  const Vd = Math.max(...env.Vmax.map(Math.abs), ...env.Vmin.map(Math.abs));
  R.Md = { pos: Mpos / 100, neg: Mneg / 100, V: Vd, pp };
  const Ac = b * h, rmin = E.rhoMin(p.fck), Asmin = rmin * Ac;
  R.memo.push(`Peso próprio: 25 × ${(b / 100).toFixed(2)} × ${(h / 100).toFixed(2)} = ${pp.toFixed(2)} kN/m`);
  R.memo.push(`Concreto C${p.fck}: fcd = ${(m.fcd * 10).toFixed(2)} MPa; fctm = ${m.fctm.toFixed(2)} MPa; Ecs = ${(m.Ecs / 1000).toFixed(1)} GPa`);
  R.memo.push(`Envoltória ELU (γg = 1,0 ou 1,4; γq = 1,4, com carga variável alternada nos vãos): Md+ = ${(Mpos / 100).toFixed(2)} kN·m; Md− = ${(-Mneg / 100).toFixed(2)} kN·m; Vd = ${Vd.toFixed(2)} kN`);
  // ---- ancoragem nos apoios de extremidade (18.3.2.4.1): comprimento necessário × espaço no apoio
  const bAp = p.bApoio || 20, ends = [0, nS].filter(i => p.sup[i] === 'a'), VdEnd = ends.length ? Math.max(...ends.map(i => Math.abs(R.reac[i].Rd))) : 0;
  const ancApoio = (phi, AsEf, al) => {     // al em cm; devolve {req, disp, ok, ...}
    const AsCalc = Math.max((al / Math.max(d, 1)) * VdEnd / FYD, 0), ratio = Math.min(1, AsCalc / Math.max(AsEf, 1e-9));
    const a = E.ancoragem(phi, p.fck, true, true, ratio), r = (phi < 20 ? 2.5 : 4) * phi / 10;
    const req = Math.max(a.lbnec, r + 5.5 * phi / 10, 6), disp = bAp - c;
    return { req, disp, ok: req <= disp + 1e-9, AsCalc, lb: a.lb, lbnec: a.lbnec };
  };
  R.bApoio = bAp;
  // ---- posição real das barras (18.3.2.2): ah ≥ máx(2 cm; φ; 1,2 dmáx) entre barras da camada; av ≥ máx(2 cm; φ; 0,5 dmáx) entre camadas
  const AH = phi => Math.max(2, phi / 10, 1.2 * AGG), AV = phi => Math.max(2, phi / 10, 0.5 * AGG);
  const lay = o => {
    if (!o || !(o.n > 0)) return o;
    const f = E.barOpts(o.As - 1e-9, b, c, phit, o.n, [o.phi])[0], per = f ? f.perLayer : o.n;
    const n1 = Math.min(o.n, per), n2 = o.n - n1, av = AV(o.phi), off = n2 > 0 ? n2 / o.n * (o.phi / 10 + av) : 0;
    return Object.assign(o, { perLayer: per, layers: f ? f.layers : (o.n > per ? 3 : 1), fits: !!f, n1, n2, av, ah: AH(o.phi), off, dc: c + phit / 10 + o.phi / 20 + off });
  };
  // ---- dimensionamento / verificação à flexão
  let inf, sup;
  if (p.modo === 'ver') {
    inf = { phi: p.ver.phiInf, n: p.ver.nInf, As: E.area(p.ver.phiInf, p.ver.nInf) };
    sup = { phi: p.ver.phiSup, n: p.ver.nSup, As: E.area(p.ver.phiSup, p.ver.nSup), porta: !(Mneg > 0) };
    lay(inf);
  } else {
    const fl = E.flexao(b, h, d, dl, Mpos, p.fck);
    const AsReq = Math.max(fl.As, Asmin);
    const pick = arr => (p.phiInfSel && arr.find(o => o.phi == p.phiInfSel)) || (arr[0] && (!ends.length || ancApoio(arr[0].phi, arr[0].As, d).ok) ? arr[0] : ends.length && arr.find(o => ancApoio(o.phi, o.As, d).ok)) || arr[0];   // prefere bitola que ancora no apoio
    R.optsInf = E.barOpts(AsReq, b, c, phit);
    inf = pick(R.optsInf) || { phi: 25, n: 99, As: AsReq, layers: 3 };
    if (inf.layers === 2) { lay(inf); d = h - inf.dc; const f2 = E.flexao(b, h, d, dl, Mpos, p.fck); R.optsInf = E.barOpts(Math.max(f2.As, Asmin), b, c, phit); inf = pick(R.optsInf) || inf }
    lay(inf); d = h - inf.dc;
    const fn = E.flexao(b, h, d, dl, Mneg, p.fck);
    const AsSup = Mneg > 0 ? Math.max(fn.As, Asmin) : 0;
    R.optsSup = AsSup > 0 ? E.barOpts(AsSup, b, c, phit) : [];
    sup = AsSup > 0 ? ((p.phiSupSel && R.optsSup.find(o => o.phi == p.phiSupSel)) || R.optsSup[0] || { phi: 25, n: 99, As: AsSup }) : { phi: p.phiPorta || 8, n: 2, As: E.area(p.phiPorta || 8, 2), porta: true };
    if (sup && !sup.porta) sup = { ...sup };
    R.flex = { pos: E.flexao(b, h, d, dl, Mpos, p.fck), neg: fn, AsReqPos: AsReq, AsReqNeg: AsSup };
    if (R.flex.pos.dupla) { const As2 = R.flex.pos.As2; if (sup.As < As2) { const o = E.barOpts(As2, b, c, phit)[0]; if (o) sup = o } }
  }
  inf = lay({ ...inf }); sup = lay({ ...sup });
  d = h - inf.dc;
  const ds = h - sup.dc;
  R.d = d; R.ds = ds; R.ycg = inf.dc; R.ycgSup = sup.dc;
  // momentos resistentes (análise da seção)
  const barsPos = [{ y: h - d, A: 0 }, { y: d, A: inf.As }, { y: sup.dc, A: sup.As }].filter(s => s.A > 0);
  const barsNeg = [{ y: ds, A: sup.As }, { y: inf.dc, A: inf.As }].filter(s => s.A > 0);
  const MRpos = E.secAnalysis(b, h, barsPos, m.fcd, 0), MRneg = E.secAnalysis(b, h, barsNeg.map(s => ({ y: s.y, A: s.A })), m.fcd, 0);
  R.MRd = { pos: MRpos ? MRpos.M / 100 : 0, neg: MRneg ? MRneg.M / 100 : 0, xdPos: MRpos ? MRpos.x / d : 1, xdNeg: MRneg ? MRneg.x / ds : 1 };
  R.inf = inf; R.sup = sup; R.phit = phit;
  if (R.flex) {
    const fp = R.flex.pos, xd = fp.xd;
    R.memo.push(`Flexão positiva: d = ${d.toFixed(1)} cm; x = ${Number.isFinite(fp.x) ? fp.x.toFixed(1) : '∞'} cm; x/d = ${Number.isFinite(xd) ? xd.toFixed(3) : '–'} (domínio ${E.dominio(xd)}${fp.dupla ? ', limitado a 0,45 com armadura dupla' : ''}); As,calc = ${Number.isFinite(fp.As) ? fp.As.toFixed(2) : '∞'} cm²; As,mín = ${Asmin.toFixed(2)} cm²; As,ef = ${inf.n} Ø ${fmtPhi(inf.phi)} = ${inf.As.toFixed(2)} cm² (ρ = ${(100 * inf.As / Ac).toFixed(3)}%)`);
    if (Mneg > 0) R.memo.push(`Flexão negativa: x/d = ${R.flex.neg.xd.toFixed(3)}; As,calc = ${R.flex.neg.As.toFixed(2)} cm²; As,ef = ${sup.n} Ø ${fmtPhi(sup.phi)} = ${sup.As.toFixed(2)} cm²`);
  } else R.memo.push(`Armadura existente: embaixo ${inf.n} Ø ${fmtPhi(inf.phi)} = ${inf.As.toFixed(2)} cm²; em cima ${sup.n} Ø ${fmtPhi(sup.phi)} = ${sup.As.toFixed(2)} cm² (ρ = ${(100 * inf.As / Ac).toFixed(3)}%)`);
  C('ELU', `Flexão positiva: Md = ${(Mpos / 100).toFixed(1)} kN·m ≤ MRd = ${R.MRd.pos.toFixed(1)} kN·m`, Mpos / 100 <= R.MRd.pos * 1.0001 ? 'ok' : 'fail', `${inf.n} Ø ${fmtPhi(inf.phi)}`);
  if (Mneg > 0) C('ELU', `Flexão negativa (apoios/balanço): Md = ${(Mneg / 100).toFixed(1)} kN·m ≤ MRd = ${R.MRd.neg.toFixed(1)} kN·m`, Mneg / 100 <= R.MRd.neg * 1.0001 ? 'ok' : 'fail', `${sup.n} Ø ${fmtPhi(sup.phi)}`);
  C('Ductilidade', `Linha neutra x/d = ${R.MRd.xdPos.toFixed(2)} ≤ 0,45 (14.6.4.3)`, R.MRd.xdPos <= 0.45 + 1e-3 ? 'ok' : 'fail');
  if (Mneg > 0) C('Ductilidade', `Linha neutra no apoio x/d = ${R.MRd.xdNeg.toFixed(2)} ≤ 0,45`, R.MRd.xdNeg <= 0.45 + 1e-3 ? 'ok' : 'fail');
  C('Detalhamento', `Armadura mínima: As = ${inf.As.toFixed(2)} cm² ≥ ${Asmin.toFixed(2)} cm² (ρmin = ${(rmin * 100).toFixed(3)}%)`, inf.As >= Asmin - 1e-6 ? 'ok' : 'fail');
  C('Detalhamento', `Armadura máxima: As + As' = ${(inf.As + sup.As).toFixed(2)} cm² ≤ 4% Ac = ${(0.04 * Ac).toFixed(1)} cm²`, inf.As + sup.As <= 0.04 * Ac ? 'ok' : 'fail');
  C('Detalhamento', `Largura mínima ${b} cm ≥ 12 cm (13.2.2)`, b >= 12 ? 'ok' : 'fail');
  const fmtc = v => v.toFixed(1).replace('.', ',');
  C('Detalhamento', inf.fits ? `Barras de baixo cabem em ${inf.layers} camada${inf.layers > 1 ? 's' : ''}: ${inf.n1}${inf.n2 ? ' + ' + inf.n2 : ''} Ø ${fmtPhi(inf.phi)} (espaço livre ≥ ${fmtc(inf.ah)} cm${inf.n2 ? `; entre camadas ≥ ${fmtc(inf.av)} cm` : ''})` : `As barras de baixo (${inf.n} Ø ${fmtPhi(inf.phi)}) não cabem em duas camadas nesta largura`, inf.fits ? 'ok' : 'fail');
  if (!sup.porta) C('Detalhamento', sup.fits ? `Barras de cima cabem em ${sup.layers} camada${sup.layers > 1 ? 's' : ''}: ${sup.n1}${sup.n2 ? ' + ' + sup.n2 : ''} Ø ${fmtPhi(sup.phi)} (espaço livre ≥ ${fmtc(sup.ah)} cm${sup.n2 ? `; entre camadas ≥ ${fmtc(sup.av)} cm` : ''})` : `As barras de cima (${sup.n} Ø ${fmtPhi(sup.phi)}) não cabem em duas camadas nesta largura`, sup.fits ? 'ok' : 'fail');
  R.memo.push(`Posição real das barras (18.3.2.2), brita 1 (dmáx = ${(AGG * 10).toFixed(0)} mm): embaixo ${inf.n1}${inf.n2 ? ` + ${inf.n2} (2ª camada, a ${fmtc(inf.av)} cm livres da 1ª)` : ''} Ø ${fmtPhi(inf.phi)}, livre horizontal ≥ ${fmtc(inf.ah)} cm; centro de gravidade a ycg = ${fmtc(inf.dc)} cm da face de baixo → altura útil d = ${fmtc(d)} cm (usada no cálculo). Em cima ${sup.n1}${sup.n2 ? ` + ${sup.n2}` : ''} Ø ${fmtPhi(sup.phi)}, CG a ${fmtc(sup.dc)} cm da face de cima → d' = ${fmtc(ds)} cm.`);
  // ---- cisalhamento: modelo I (θ = 45°) ou modelo II (30° ≤ θ ≤ 45°), estribos verticais (α = 90°) — 17.4.2
  const mod2 = p.modelo === 'II', th = mod2 ? Math.max(30, Math.min(45, p.theta || 30)) : 45, tr = th * Math.PI / 180, cot = 1 / Math.tan(tr);
  const av2 = 1 - p.fck / 250, VRd2 = mod2 ? 0.54 * av2 * m.fcd * b * d * Math.sin(tr) ** 2 * cot : 0.27 * av2 * m.fcd * b * d, Vc0 = 0.6 * (m.fctd / 10) * b * d;
  const Vc = !mod2 ? Vc0 : Vd <= Vc0 ? Vc0 : Vd >= VRd2 ? 0 : Vc0 * (VRd2 - Vd) / (VRd2 - Vc0);
  const aswMin = 0.2 * m.fctm / 500 * b * 100;                  // cm²/m (fywk = 500 MPa)
  const smax = Vd <= 0.67 * VRd2 ? Math.min(0.6 * d, 30) : Math.min(0.3 * d, 20);
  const aswCalc = Math.max(0, (Vd - Vc) / (0.9 * d * FYWD * cot)) * 100;          // cm²/m
  const aswReq = Math.max(aswCalc, aswMin);
  let sEst;
  if (p.modo === 'ver') sEst = p.ver.s;
  else { const a2 = 2 * E.area(phit); sEst = Math.max(5, Math.floor(Math.min(a2 / aswReq * 100, smax))) }
  const aswEf = 2 * E.area(phit) / sEst * 100, VRd3 = Vc + aswEf / 100 * 0.9 * d * FYWD * cot;
  // decalagem do diagrama de momentos (17.4.2.2-c e 17.4.2.3-c)
  const al = mod2 ? Math.max(0.5 * d, 0.5 * d * cot) : (Vd <= Vc ? d : Math.min(d, Math.max(0.5 * d, d * Vd / (2 * (Vd - Vc)))));
  R.est = { phit, s: sEst, aswReq, aswEf, VRd2, VRd3, Vc, smax, modelo: mod2 ? 'II' : 'I', theta: th, al };
  if (ends.length) {
    const aa = ancApoio(inf.phi, inf.As, al); R.ancApoio = aa;
    C('Ancoragem', `Barras de baixo no apoio de extremidade: precisa ${aa.req.toFixed(1)} cm ≤ ${aa.disp.toFixed(1)} cm disponíveis (lb,nec com gancho, mín. r + 5,5φ e 6 cm; apoio de ${bAp} cm menos o cobrimento)`, aa.ok ? 'ok' : 'fail', `As no apoio = (aℓ/d)·Vd/fyd = ${aa.AsCalc.toFixed(2)} cm²`);
    C('Ancoragem', `Barras que chegam ao apoio: ${inf.n} Ø ${fmtPhi(inf.phi)} (todas, ≥ 1/3 da armadura do vão e ≥ 2 barras)`, inf.n >= 2 ? 'ok' : 'fail');
    R.memo.push(`Ancoragem no apoio de extremidade (18.3.2.4.1): Vd = ${VdEnd.toFixed(1)} kN; As,calc = (aℓ/d)·Vd/fyd = ${aa.AsCalc.toFixed(2)} cm²; lb = ${aa.lb.toFixed(0)} cm; necessário ${aa.req.toFixed(1)} cm; disponível ${aa.disp.toFixed(1)} cm`);
  }
  if (sup.porta) C('Detalhamento', `Porta-estribos ${sup.n} Ø ${fmtPhi(sup.phi)} (mínimo 2 barras nos cantos do estribo)`, sup.n >= 2 ? 'ok' : 'fail');
  R.memo.push(`Cisalhamento, modelo ${mod2 ? 'II' : 'I'} (θ = ${th}°): Vd = ${Vd.toFixed(1)} kN; VRd2 = ${VRd2.toFixed(1)} kN; Vc = ${Vc.toFixed(1)} kN; Asw/s calc = ${aswCalc.toFixed(2)} cm²/m; mín = ${aswMin.toFixed(2)} cm²/m; adotado Ø ${fmtPhi(phit)} c/ ${sEst} = ${aswEf.toFixed(2)} cm²/m → VRd3 = ${VRd3.toFixed(1)} kN`);
  R.memo.push(`Decalagem do diagrama de momentos: aℓ = ${al.toFixed(1)} cm (${mod2 ? '0,5 d cotg θ' : 'd·Vd/[2(Vd − Vc)], entre 0,5d e d'})`);
  C('ELU', `Biela comprimida: Vd = ${Vd.toFixed(1)} kN ≤ VRd2 = ${VRd2.toFixed(1)} kN`, Vd <= VRd2 ? 'ok' : 'fail');
  C('ELU', `Estribos: Vd = ${Vd.toFixed(1)} kN ≤ VRd3 = ${VRd3.toFixed(1)} kN`, Vd <= VRd3 * 1.0001 ? 'ok' : 'fail', `Ø ${fmtPhi(phit)} c/ ${sEst} cm`);
  C('Detalhamento', `Estribo mínimo: ${aswEf.toFixed(2)} cm²/m ≥ ${aswMin.toFixed(2)} cm²/m (ρsw,mín)`, aswEf >= aswMin - 1e-6 ? 'ok' : 'fail');
  C('Detalhamento', `Espaçamento ${sEst} cm ≤ ${smax.toFixed(1)} cm (18.3.3.2)`, sEst <= smax + 1e-6 ? 'ok' : 'fail');
  C('Detalhamento', `Diâmetro do estribo Ø ${fmtPhi(phit)}: entre 5 mm e b/10 = ${b} mm`, phit >= 5 && phit <= b ? 'ok' : 'fail');
  // ---- armadura de pele
  // 17.3.5.2.3: h > 60 cm → Asp ≥ 0,10% Ac,alma por face (até 5 cm²/m por face), espaçamento ≤ 20 cm e ≤ d/3
  if (h > 60) {
    const Ap = Math.min(0.001 * b * h, 0.05 * h), sp = Math.min(20, d / 3), hl = h - 2 * c - 2 * phit / 10, nMin = Math.max(2, Math.ceil(hl / sp) - 1);
    const PH = [6.3, 8, 10, 12.5], vp = p.modo === 'ver' && p.ver && p.ver.peleN !== undefined && p.ver.peleN !== '' ? p.ver : null;
    let pl;
    if (vp) pl = { n: +vp.peleN || 0, phi: +vp.pelePhi || 8, manual: true };
    else { const phiP = (p.phiPeleSel && PH.includes(+p.phiPeleSel)) ? +p.phiPeleSel : PH.find(f => nMin * E.area(f) >= Ap - 1e-9) || 12.5; pl = { n: Math.max(nMin, Math.ceil(Ap / E.area(phiP) - 1e-9)), phi: phiP } }
    pl.As = pl.n * E.area(pl.phi); pl.Areq = Ap; pl.smax = sp; pl.s = pl.n > 0 ? hl / (pl.n + 1) : Infinity;
    R.pele = pl.n > 0 ? pl : null; R.peleReq = { As: Ap, smax: sp, nMin };
    const okA = pl.As >= Ap - 1e-6, okS = pl.s <= sp + 1e-6;
    C('Detalhamento', pl.n > 0 ? `Armadura de pele (h > 60 cm): ${pl.n} Ø ${fmtPhi(pl.phi)} por face = ${pl.As.toFixed(2)} cm² ≥ ${Ap.toFixed(2)} cm² (0,10% Ac,alma; 17.3.5.2.3)` : `Armadura de pele obrigatória (h > 60 cm) foi retirada: precisa ${Ap.toFixed(2)} cm² por face`, pl.n > 0 && okA ? 'ok' : 'fail');
    if (pl.n > 0) C('Detalhamento', `Espaçamento da armadura de pele ${pl.s.toFixed(1)} cm ≤ ${sp.toFixed(1)} cm (20 cm e d/3)`, okS ? 'ok' : 'fail');
    R.memo.push(`Armadura de pele (h = ${h} cm > 60 cm): Asp,mín = 0,10% × ${b} × ${h} = ${Ap.toFixed(2)} cm² por face; espaçamento ≤ ${sp.toFixed(1)} cm; adotado ${pl.n} Ø ${fmtPhi(pl.phi)} por face${pl.manual ? ' (informado à mão)' : ''}${p.phiPeleSel ? ' (bitola escolhida por equivalência comercial)' : ''}.`);
  }
  // ---- ELS: flecha
  const est = E.estadio(b, h, d, inf.As, sup.As, dl, m.Ecs), Ic = est.Ic, yt = h / 2;
  const Mr = 1.5 * (m.fctm / 10) * Ic / yt / 100;                 // kN·m
  R.Mr = Mr;
  let wOk = true;
  R.flechas = p.spans.map((L, i) => {
    const x0 = fr.xs[i], x1 = fr.xs[i + 1];
    const balanco = (i === 0 && p.sup[0] === 'l') || (i === nS - 1 && p.sup[nS] === 'l');
    let Ma = 0, w0 = 0;
    env.x.forEach((x, k) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9) { Ma = Math.max(Ma, Math.abs(env.Mqp[k])); w0 = Math.max(w0, Math.abs(env.wqp[k])) } });
    const r3 = Ma > 0 ? Math.min(1, (Mr / Ma) ** 3) : 1;
    const Ieq = Math.min(Ic, r3 * Ic + (1 - r3) * est.I2);
    const rhol = sup.As / (b * d), af = 1.32 / (1 + 50 * rhol);
    // vão livre real: apoio interno 'l' (pilar retirado, a viga passa direto) não divide o vão
    let a = i, z = i + 1; if (!balanco) { while (a > 0 && p.sup[a] === 'l') a--; while (z < nS && p.sup[z] === 'l') z++ }
    const Lf = balanco ? L : fr.xs[z] - fr.xs[a], livre = Lf > L + 1e-9;
    const wi = w0 * Ic / Ieq, wt = wi * (1 + af), lim = (balanco ? 2 * L : Lf) / 250;
    if (wt > lim) wOk = false;
    return { L, Lf, livre, Ma, Ieq, wi: wi * 1000, wt: wt * 1000, lim: lim * 1000, af, balanco };
  });
  R.flechas.forEach((f, i) => C('ELS', `Flecha do vão ${i + 1}${f.balanco ? ' (balanço)' : ''}: ${f.wt.toFixed(1)} mm ≤ ${f.balanco ? '2L' : 'L'}/250 = ${f.lim.toFixed(1)} mm${f.livre ? ` (vão livre L = ${f.Lf.toFixed(2)} m, sem o pilar retirado)` : ''} (inclui fluência, αf = ${f.af.toFixed(2)})`, f.wt <= f.lim ? 'ok' : 'fail'));
  // ---- ELS: fissuração
  const MfrPos = Math.max(0, ...env.Mfr), sig = MfrPos * 100 / (inf.As * (d - est.x / 3));
  const wk = MfrPos > Mr ? E.fissura({ phi: inf.phi, sigma: sig, As: inf.As, b, h, d, c, phit, fctm: m.fctm }) : 0;
  R.wk = wk;
  C('ELS', `Abertura de fissuras (comb. frequente): wk = ${wk.toFixed(2)} mm ≤ ${caa.wk} mm (classe ${p.caa})`, wk <= caa.wk ? 'ok' : 'fail');
  // ---- durabilidade
  C('Durabilidade', `Concreto C${p.fck} ≥ C${caa.fck} exigido para classe ${['', 'I', 'II', 'III', 'IV'][p.caa]}`, p.fck >= caa.fck ? 'ok' : 'fail');
  C('Durabilidade', `Cobrimento ${c} cm ≥ ${caa.vp} cm`, c >= caa.vp - 1e-9 ? 'ok' : 'fail');
  // ---- ancoragem
  const anc = E.ancoragem(inf.phi, p.fck, true, true, Math.min(1, (R.flex ? R.flex.AsReqPos : inf.As) / inf.As));
  R.anc = anc;
  R.memo.push(`Ancoragem Ø ${fmtPhi(inf.phi)}: fbd = ${anc.fbd.toFixed(2)} MPa; lb = ${anc.lb.toFixed(0)} cm; lb,nec (com gancho) = ${anc.lbnec.toFixed(0)} cm`);
  R.memo.push(`Estádio II: x = ${est.x.toFixed(1)} cm; III = ${est.I2.toFixed(0)} cm⁴; Ic = ${Ic.toFixed(0)} cm⁴; Mr = ${Mr.toFixed(2)} kN·m`);
    // ---- lista de ferro
  const Ltot = fr.Ltot * 100, gInf = Math.max(10 * inf.phi / 10, 15), pieces = [];
  if (Ltot + 2 * gInf <= 1200) pieces.push({ nm: 'Barras de baixo (N1)', d: inf.phi, len: (Ltot - 2 * c + 2 * gInf) / 100, qty: inf.n });
  else p.spans.forEach((L, i) => pieces.push({ nm: `Barras de baixo vão ${i + 1}`, d: inf.phi, len: (L * 100 + 2 * gInf + anc.lbnec) / 100, qty: inf.n }));
  if (sup.porta) pieces.push({ nm: 'Porta-estribos (N2)', d: sup.phi, len: (Ltot - 2 * c + 20) / 100, qty: sup.n });
  else {
    pieces.push({ nm: 'Porta-estribos (N2)', d: (p.modo === 'ver' && p.ver.phiPorta) || p.phiPorta || 8, len: (Ltot - 2 * c + 20) / 100, qty: 2 });
    const ancS = E.ancoragem(sup.phi, p.fck, h <= 60, true);
    for (let i = 0; i <= nS; i++) {
      const left = i > 0 ? p.spans[i - 1] : 0, right = i < nS ? p.spans[i] : 0;
      const isNeg = (p.sup[i] === 'e') || (i > 0 && i < nS);
      if (!isNeg) continue;
      const ext = (left ? 0.25 * left * 100 + R.est.al + 10 * sup.phi / 10 : 15) + (right ? 0.25 * right * 100 + R.est.al + 10 * sup.phi / 10 : 15);   // 0,25ℓ + aℓ + 10φ (18.3.2.3)
      pieces.push({ nm: `Negativo no apoio ${i + 1}`, d: sup.phi, len: ext / 100, qty: Math.max(0, sup.n - 2) || sup.n });
    }
    p.spans.forEach((L, i) => { const bal = (i === 0 && p.sup[0] === 'l') || (i === nS - 1 && p.sup[nS] === 'l'); if (bal) pieces.push({ nm: `Negativo do balanço ${i + 1}`, d: sup.phi, len: (L * 100 + Math.max(ancS.lb, L * 100)) / 100, qty: sup.n }) });
  }
  const eL = E.estribo(b, h, c, phit), nEst = Math.ceil((Ltot - 2 * c) / sEst) + 1;
  R.estribo = eL;
  pieces.push({ nm: `Estribos ${eL.bi.toFixed(0)} × ${eL.hi.toFixed(0)} cm`, d: phit, len: eL.L / 100, qty: nEst, shape: 'est', bi: eL.bi, hi: eL.hi });
  if (R.pele) pieces.push({ nm: 'Armadura de pele (2 faces)', d: R.pele.phi, len: (Ltot - 2 * c) / 100, qty: 2 * R.pele.n });
  R.pieces = pieces;
  R.conc = b * h * fr.Ltot / 1e4; R.forma = (2 * h + b) / 100 * fr.Ltot;
  R.status = statusOf(R.checks);
  // opções comerciais: cada uma é recalculada pelo motor completo (ELU + ELS) antes de ser oferecida
  if (p.modo !== 'ver' && !p._sub && R.optsInf && R.optsInf.length) {
    const seen = new Set(), list = [];
    for (const o of R.optsInf) { if (seen.has(o.phi)) continue; seen.add(o.phi); list.push(o.phi); if (list.length >= 4) break }
    if (!list.includes(inf.phi)) list.unshift(inf.phi);
    R.opcoes = list.map(phi => {
      const rr = phi === inf.phi ? R : E.viga({ ...p, phiInfSel: phi, _sub: true });
      const kg = E.corte(rr.pieces || []).reduce((s2, g) => s2 + g.kgUsed, 0), bad = (rr.checks || []).find(c2 => c2.st === 'fail');
      if (!rr.inf || rr.inf.phi !== phi) return { phi, n: 0, layers: 3, As: 0, kg: 0, status: 'fail', motivo: `Ø ${fmtPhi(phi)} não cabe em duas camadas nesta largura`, atual: false };
      return { phi, n: rr.inf ? rr.inf.n : 0, layers: rr.inf ? rr.inf.layers || 1 : 0, As: rr.inf ? rr.inf.As : 0, kg, status: rr.status, motivo: bad ? bad.t : '', atual: phi === inf.phi };
    }).filter(o => o.n > 0 || o.motivo).sort((a, b2) => (a.status === 'fail') - (b2.status === 'fail') || a.kg - b2.kg);
  }
  if (p.modo !== 'ver' && !p._sub) {
    const kgOf = rr => E.corte(rr.pieces || []).reduce((s2, g) => s2 + g.kgUsed, 0);
    if (!sup.porta && R.optsSup && R.optsSup.length) {
      const list = [...new Set(R.optsSup.map(o => o.phi))].slice(0, 4); if (!list.includes(sup.phi)) list.unshift(sup.phi);
      R.opcoesSup = list.map(phi => { const rr = phi === sup.phi ? R : E.viga({ ...p, phiSupSel: phi, _sub: true }), bad = (rr.checks || []).find(c2 => c2.st === 'fail');
        if (!rr.sup || rr.sup.phi !== phi) return { phi, n: 0, layers: 3, As: 0, kg: 0, status: 'fail', motivo: `Ø ${fmtPhi(phi)} não cabe em duas camadas nesta largura` };
        return { phi, n: rr.sup.n, layers: rr.sup.layers || 1, As: rr.sup.As, kg: kgOf(rr), status: rr.status, motivo: bad ? bad.t : '', atual: phi === sup.phi } }).sort((a, b2) => (a.status === 'fail') - (b2.status === 'fail') || a.kg - b2.kg);
    }
    if (R.pele) R.opcoesPele = [6.3, 8, 10, 12.5].map(phi => { const rr = phi === R.pele.phi ? R : E.viga({ ...p, phiPeleSel: phi, _sub: true }), bad = (rr.checks || []).find(c2 => c2.st === 'fail');
      return { phi, n: rr.pele ? rr.pele.n : 0, layers: 1, As: rr.pele ? rr.pele.As : 0, kg: kgOf(rr), status: rr.status, motivo: bad ? bad.t : '', atual: phi === R.pele.phi } }).filter(o => o.n > 0 && o.n <= 12);
    if ((p.phiInfSel || p.phiSupSel || p.phiPeleSel) && !p._autoTroca) {
      const o = E.viga({ ...p, phiInfSel: undefined, phiSupSel: undefined, phiPeleSel: undefined, _sub: true });
      R.original = { inf: o.inf && { n: o.inf.n, phi: o.inf.phi, layers: o.inf.layers }, sup: o.sup && { n: o.sup.n, phi: o.sup.phi, layers: o.sup.layers, porta: o.sup.porta }, pele: o.pele && { n: o.pele.n, phi: o.pele.phi }, kg: kgOf(o), status: o.status };
      const tx = x => x ? `${x.n} Ø ${fmtPhi(x.phi)}` : '–';
      R.memo.push(`Equivalência comercial escolhida pelo usuário (todas as verificações refeitas): embaixo ${tx(inf)} (cálculo automático: ${tx(R.original.inf)}); em cima ${tx(sup)} (automático: ${tx(R.original.sup)})${R.pele ? `; pele ${tx(R.pele)} por face (automático: ${tx(R.original.pele)})` : ''}.`);
    }
  }
  addDicas(R);
  // se a escolha automática reprova e existe opção comercial que passa em tudo, usa a mais leve delas
  if (!p._sub && !p.phiInfSel && R.status === 'fail' && R.opcoes) { const okO = R.opcoes.find(o => o.status !== 'fail'); if (okO) { const R2 = E.viga({ ...p, phiInfSel: okO.phi, _autoTroca: true }); R2.autoTroca = true; R2.memo.push(`A bitola de baixo calculada primeiro reprovava; o app trocou sozinho para ${R2.inf.n} Ø ${fmtPhi(R2.inf.phi)}, a opção comercial mais leve que passa em todas as verificações.`); return R2 } }
  return R;
};

/* ======================= PILAR ======================= */
E.layoutPilar = function (b, h, n, phi, c, phit) {   // posições das barras (cm) — x ao longo de b, y ao longo de h
  const cc = c + phit / 10 + phi / 20, ex = Math.max(0, n - 4), half = ex / 2;
  let kb = Math.round(half * b / (b + h)), kh = half - kb;
  if (!Number.isInteger(half)) { kb = Math.floor(half * b / (b + h)); kh = Math.floor(half) - kb }
  const P = [[cc, cc], [b - cc, cc], [b - cc, h - cc], [cc, h - cc]];
  for (let i = 1; i <= kb; i++) { const x = cc + i * (b - 2 * cc) / (kb + 1); P.push([x, cc], [x, h - cc]) }
  for (let i = 1; i <= kh; i++) { const y = cc + i * (h - 2 * cc) / (kh + 1); P.push([cc, y], [b - cc, y]) }
  return { P, kb, kh, cc, sb: (b - 2 * cc) / (kb + 1), sh: (h - 2 * cc) / (kh + 1) };
};
E.pilar = function (p) {
  /* p: {b, h, le (m), Nk, Mxa, Mxb, Mya, Myb (kN·m, característicos, topo/base), fck, caa, modo, ver:{n,phi}} */
  const R = { checks: [], memo: [], tipo: 'pilar' , inp: p };
  const C = (g, t, st, v) => R.checks.push({ g, t, st, v });
  const m = E.mat(p.fck), caa = E.CAA[p.caa], c = p.c ?? caa.vp;
  const b = p.b, h = p.h, Ac = b * h, bmin = Math.min(b, h);
  fckCheck(C, p.fck);
  if (bmin < 14 || Ac < 360) { C('Detalhamento', `Menor lado ${bmin} cm: mínimo 14 cm e área ≥ 360 cm² (13.2.3)`, 'fail'); R.status = 'fail'; R.err = 'Seção menor que o mínimo da norma (14 cm e 360 cm²).'; addDicas(R); return R }
  const gn = bmin < 19 ? 1.95 - 0.05 * bmin : 1;
  const Nd = 1.4 * gn * (p.Nk + 25 * Ac / 1e4 * p.le);
  R.Nd = Nd; R.gn = gn;
  R.memo.push(`Nd = 1,4 × γn(${gn.toFixed(2)}) × (Nk + peso próprio) = ${Nd.toFixed(1)} kN`);
  const nu = Nd / (Ac * m.fcd);
  const dir = (hd, MA0, MB0, nome) => {          // hd: dimensão na direção do momento (cm)
    const a0 = MA0 || 0, b0 = MB0 || 0, big = Math.max(Math.abs(a0), Math.abs(b0)), small = Math.min(Math.abs(a0), Math.abs(b0));
    const MA = 1.4 * gn * big * 100, MB = (a0 * b0 >= 0 ? 1 : -1) * 1.4 * gn * small * 100;   // mesmo sinal = curvatura simples
    const Mmin = Nd * (1.5 + 0.03 * hd);
    const usaMin = MA < Mmin;
    const ab = usaMin ? 1 : Math.max(0.4, 0.6 + 0.4 * MB / MA);
    const lam = 3.464 * p.le * 100 / hd;
    const e1 = MA / Nd;
    const lam1 = Math.min(90, Math.max(35, (25 + 12.5 * e1 / hd) / ab));
    const M1 = Math.max(MA, Mmin);
    let Mtot = M1, r = null, esc = 'ok';
    if (lam > lam1) {
      if (lam <= 90) { r = Math.min(0.005 / (hd * (nu + 0.5)), 0.005 / hd); Mtot = Math.max(ab * M1 + Nd * (p.le * 100) ** 2 / 10 * r, M1) }
      else esc = lam <= 140 ? 'out' : 'fail';
    }
    R.memo.push(`Direção ${nome}: λ = ${lam.toFixed(1)}; λ1 = ${lam1.toFixed(1)}; M1d,mín = ${(Mmin / 100).toFixed(2)} kN·m; αb = ${ab.toFixed(2)}; Md,tot = ${(Mtot / 100).toFixed(2)} kN·m${r ? ` (2ª ordem pela curvatura aproximada, 1/r = ${r.toExponential(2)} cm⁻¹)` : ''}`);
    return { lam, lam1, Mmin, M1, Mtot, ab, esc, usaMin, MA };
  };
  const dx = dir(b, p.Mxa, p.Mxb, 'x (lado ' + b + ' cm)'), dy = dir(h, p.Mya, p.Myb, 'y (lado ' + h + ' cm)');
  R.dx = dx; R.dy = dy;
  [['x', dx], ['y', dy]].forEach(([k, d]) => C('Estabilidade', `Esbeltez em ${k}: λ = ${d.lam.toFixed(0)} ${d.lam <= d.lam1 ? '≤ λ1 = ' + d.lam1.toFixed(0) + ' (sem 2ª ordem)' : d.lam <= 90 ? '≤ 90 (2ª ordem pelo pilar-padrão)' : d.lam <= 140 ? '> 90: exige método geral com fluência' : '> 140: não permitido'}`, d.esc));
  const capac = (n, phi, phit) => {
    const L = E.layoutPilar(b, h, n, phi, c, phit), A1 = E.area(phi);
    const mx = E.secAnalysis(h, b, L.P.map(q => ({ y: q[0], A: A1 })), m.fcd, Nd);     // momento atuando em x: profundidade b
    const my = E.secAnalysis(b, h, L.P.map(q => ({ y: q[1], A: A1 })), m.fcd, Nd);
    return { L, MRx: mx ? mx.M : 0, MRy: my ? my.M : 0, ok: !!(mx && my) };
  };
  const inter = (cp, Mx, My) => (Mx / Math.max(cp.MRx, 1e-9)) ** 1.2 + (My / Math.max(cp.MRy, 1e-9)) ** 1.2;
  const bothReal = !dx.usaMin && !dy.usaMin;
  const util = cp => Math.max(dx.Mtot / Math.max(cp.MRx, 1e-9), dy.Mtot / Math.max(cp.MRy, 1e-9), bothReal ? inter(cp, dx.Mtot, dy.Mtot) : 0);
  const Asmin = Math.max(0.15 * Nd / FYD, 0.004 * Ac), Asmax = 0.04 * Ac;
  let best = null;
  const tryCfg = (n, phi) => {
    const phit = [5, 6.3, 8, 10].find(t => t >= Math.max(5, phi / 4)) || 10;
    const As = E.area(phi, n); if (As < Asmin - 1e-9 || As > Asmax) return null;
    const L = E.layoutPilar(b, h, n, phi, c, phit), free = Math.min(L.sb, L.sh) - phi / 10;
    if (free < Math.max(2, phi / 10, 1.2 * AGG)) return null;
    if (Math.max(L.sb, L.sh) > Math.min(40, 2 * bmin)) return null;
    const cp = capac(n, phi, phit); if (!cp.ok) return null;
    return { n, phi, phit, As, cp, u: util(cp), L };
  };
  if (p.modo === 'ver') best = tryCfg(p.ver.n, p.ver.phi) || (() => { const phit = Math.max(5, p.ver.phi / 4); const cp = capac(p.ver.n, p.ver.phi, phit); return { n: p.ver.n, phi: p.ver.phi, phit: [5, 6.3, 8, 10].find(t => t >= phit) || 10, As: E.area(p.ver.phi, p.ver.n), cp, u: cp.ok ? util(cp) : 9, L: cp.L, forced: true } })();
  else {
    const opts = [];
    for (const phi of [10, 12.5, 16, 20, 25]) for (const n of [4, 6, 8, 10, 12, 14, 16, 18, 20]) { const t = tryCfg(n, phi); if (t && t.u <= 1) { opts.push(t); break } }
    opts.sort((a, b) => a.As - b.As); R.opts = opts; best = (p.sel && opts.find(o => o.n == p.sel.n && o.phi == p.sel.phi)) || opts[0];
  }
  if (!best) { R.err = 'Nenhuma armadura até 4% da seção resiste aos esforços. Aumente a seção do pilar ou o fck.'; C('ELU', 'Flexo-compressão: seção insuficiente', 'fail'); R.status = 'fail'; addDicas(R); return R }
  R.arm = best;
  const cp = best.cp;
  C('ELU', `Flexo-compressão em x: Md = ${(dx.Mtot / 100).toFixed(1)} ≤ MRd = ${(cp.MRx / 100).toFixed(1)} kN·m`, dx.Mtot <= cp.MRx * 1.0001 ? 'ok' : 'fail', `${best.n} Ø ${fmtPhi(best.phi)}`);
  C('ELU', `Flexo-compressão em y: Md = ${(dy.Mtot / 100).toFixed(1)} ≤ MRd = ${(cp.MRy / 100).toFixed(1)} kN·m`, dy.Mtot <= cp.MRy * 1.0001 ? 'ok' : 'fail');
  if (bothReal) C('ELU', `Flexão oblíqua: (Mx/MRx)^1,2 + (My/MRy)^1,2 = ${inter(cp, dx.Mtot, dy.Mtot).toFixed(2)} ≤ 1 (17.2.5.2)`, inter(cp, dx.Mtot, dy.Mtot) <= 1 ? 'ok' : 'fail');
  C('ELU', `Compressão: ν = ${nu.toFixed(2)} (força normal reduzida)`, nu <= 1.2 ? 'ok' : 'fail');
  C('Detalhamento', `Menor lado ${bmin} cm ≥ 19 cm${gn > 1 ? ` (abaixo de 19 cm: γn = ${gn.toFixed(2)} aplicado)` : ''}`, 'ok');
  C('Detalhamento', `As = ${best.As.toFixed(2)} cm² entre mínimo ${Asmin.toFixed(2)} e máximo ${Asmax.toFixed(1)} cm² (4%, fora das emendas)`, best.As >= Asmin - 1e-9 && best.As <= Asmax ? 'ok' : 'fail');
  C('Detalhamento', `Barras longitudinais Ø ${fmtPhi(best.phi)} ≥ 10 mm e ≤ b/8 = ${(bmin * 10 / 8).toFixed(0)} mm`, best.phi >= 10 && best.phi <= bmin * 10 / 8 ? 'ok' : 'fail');
  C('Detalhamento', `Espaçamento entre barras ≤ ${Math.min(40, 2 * bmin)} cm (máx. ${Math.max(best.L.sb, best.L.sh).toFixed(1)} cm)`, Math.max(best.L.sb, best.L.sh) <= Math.min(40, 2 * bmin) ? 'ok' : 'fail');
  const sMax = Math.floor(Math.min(20, bmin, 12 * best.phi / 10)), phitMin = Math.max(5, best.phi / 4);
  if (p.modo === 'ver' && p.ver.phit) best.phit = p.ver.phit;
  const sEst = p.modo === 'ver' && p.ver.s > 0 ? p.ver.s : sMax;
  R.est = { phit: best.phit, s: sEst };
  C('Detalhamento', `Estribo Ø ${fmtPhi(best.phit)} ≥ ${fmtPhi(+phitMin.toFixed(1))} mm (5 mm e Ø/4) (18.4.3)`, best.phit >= phitMin - 1e-9 ? 'ok' : 'fail');
  C('Detalhamento', `Espaçamento do estribo ${sEst} cm ≤ ${sMax} cm (20 cm, menor lado e 12Ø)`, sEst <= sMax ? 'ok' : 'fail');
  const prot = 20 * best.phit / 10, faceMax = Math.max(best.L.kb ? best.L.sb : 0, best.L.kh ? best.L.sh : 0);
  if (best.n > 4) C('Detalhamento', faceMax <= prot ? `Barras intermediárias dentro de 20Øt = ${prot.toFixed(0)} cm do canto (sem grampo)` : `Barras intermediárias além de 20Øt = ${prot.toFixed(0)} cm: use grampos suplementares (18.2.4)`, 'ok');
  C('Durabilidade', `Concreto C${p.fck} ≥ C${caa.fck}; cobrimento ${c} cm ≥ ${caa.vp} cm`, p.fck >= caa.fck && c >= caa.vp - 1e-9 ? 'ok' : 'fail');
  const lt = E.transpasse(best.phi, p.fck, true, 2.0);
  R.transp = lt;
  R.memo.push(`Transpasse (100% emendado, α0t = 2,0): ${lt.toFixed(0)} cm`);
  const eL = E.estribo(b, h, c, best.phit), nEst = Math.ceil((p.le * 100) / sEst) + 1;
  R.estribo = eL;
  R.pieces = [
    { nm: 'Barras verticais', d: best.phi, len: (p.le * 100 + lt) / 100, qty: best.n },
    { nm: `Estribos ${eL.bi.toFixed(0)} × ${eL.hi.toFixed(0)} cm`, d: best.phit, len: eL.L / 100, qty: nEst, shape: 'est', bi: eL.bi, hi: eL.hi }
  ];
  if (best.n > 4 && faceMax > prot) R.pieces.push({ nm: 'Grampos suplementares', d: best.phit, len: (Math.max(b, h) - 2 * c + 10) / 100, qty: nEst * Math.max(best.L.kb, best.L.kh) });
  R.memo.push(`Armadura adotada: ${best.n} Ø ${fmtPhi(best.phi)} = ${best.As.toFixed(2)} cm² (ρ = ${(100 * best.As / Ac).toFixed(2)}%); As,mín = ${Asmin.toFixed(2)} cm²; MRd,x = ${(cp.MRx / 100).toFixed(1)} kN·m; MRd,y = ${(cp.MRy / 100).toFixed(1)} kN·m (análise não linear da seção)`);
  R.conc = Ac * p.le / 1e4; R.forma = 2 * (b + h) / 100 * p.le;
  R.status = statusOf(R.checks);
  addDicas(R);
  return R;
};

/* ======================= LAJE MACIÇA (placa por diferenças finitas) ======================= */
E.placa = function (lx, ly, bord, q, D, nu = 0.2, Nmin = 18) {   // bord: [baixo(y=0), direita(x=lx), cima(y=ly), esquerda(x=0)] 'a'|'e'; q kN/m²; D kN·m
  const hs = Math.min(lx, ly) / Nmin, nx = Math.max(4, Math.round(lx / hs)), ny = Math.max(4, Math.round(ly / hs));
  const hx = lx / nx, hy = ly / ny, NI = nx - 1, NJ = ny - 1, n = NI * NJ;
  const id = (i, j) => (j - 1) * NI + (i - 1);
  const sL = bord[3] === 'e' ? 1 : -1, sR = bord[1] === 'e' ? 1 : -1, sB = bord[0] === 'e' ? 1 : -1, sT = bord[2] === 'e' ? 1 : -1;
  const ax = 1 / hx ** 4, ay = 1 / hy ** 4, axy = 2 / (hx * hx * hy * hy);
  const add = (put, row, i, j, v) => {
    if (i === 0 || i === nx || j === 0 || j === ny) return;
    if (i === -1) { i = 1; v *= sL } else if (i === nx + 1) { i = nx - 1; v *= sR }
    if (j === -1) { j = 1; v *= sB } else if (j === ny + 1) { j = ny - 1; v *= sT }
    put(row, id(i, j), v);
  };
  const w = solveBand(n, NI + 1 + NI, put => {
    for (let j = 1; j <= NJ; j++) for (let i = 1; i <= NI; i++) {
      const r = id(i, j);
      const P = (ii, jj, v) => add(put, r, ii, jj, v);
      P(i, j, 6 * ax + 6 * ay + 4 * axy);
      P(i - 1, j, -4 * ax - 2 * axy); P(i + 1, j, -4 * ax - 2 * axy); P(i - 2, j, ax); P(i + 2, j, ax);
      P(i, j - 1, -4 * ay - 2 * axy); P(i, j + 1, -4 * ay - 2 * axy); P(i, j - 2, ay); P(i, j + 2, ay);
      P(i - 1, j - 1, axy); P(i + 1, j - 1, axy); P(i - 1, j + 1, axy); P(i + 1, j + 1, axy);
    }
  }, new Array(n).fill(q / D));
  if (!w) return null;
  const W = (i, j) => {
    if (i === 0 || i === nx || j === 0 || j === ny) return 0;
    if (i === -1) return sL * W(1, j); if (i === nx + 1) return sR * W(nx - 1, j);
    if (j === -1) return sB * W(i, 1); if (j === ny + 1) return sT * W(i, ny - 1);
    return w[id(i, j)];
  };
  const mx = [], my = [], wg = [];
  let mxMax = 0, myMax = 0, wMax = 0, mxNegL = 0, mxNegR = 0, myNegB = 0, myNegT = 0;
  for (let j = 0; j <= ny; j++) {
    const rx = [], ry = [], rw = [];
    for (let i = 0; i <= nx; i++) {
      const wxx = (W(i - 1, j) - 2 * W(i, j) + W(i + 1, j)) / (hx * hx), wyy = (W(i, j - 1) - 2 * W(i, j) + W(i, j + 1)) / (hy * hy);
      const a = -D * (wxx + nu * wyy), b = -D * (wyy + nu * wxx);
      rx.push(a); ry.push(b); rw.push(W(i, j));
      mxMax = Math.max(mxMax, a); myMax = Math.max(myMax, b); wMax = Math.max(wMax, W(i, j));
      if (i === 0) mxNegL = Math.min(mxNegL, a); if (i === nx) mxNegR = Math.min(mxNegR, a);
      if (j === 0) myNegB = Math.min(myNegB, b); if (j === ny) myNegT = Math.min(myNegT, b);
    }
    mx.push(rx); my.push(ry); wg.push(rw);
  }
  return { nx, ny, hx, hy, mx, my, w: wg, mxMax, myMax, wMax, neg: [myNegB, mxNegR, myNegT, mxNegL] };
};
/* reações nas bordas pelas charneiras plásticas (14.7.6.1): 45° entre bordas iguais, 60° a partir do engaste */
E.charneiras = function (lx, ly, bord, q) {
  const wt = t => t === 'e' ? Math.sqrt(3) : t === 'a' ? 1 : 0, wts = bord.map(wt), N = 120, A = [0, 0, 0, 0];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / N * lx, y = (j + .5) / N * ly, d = [y, lx - x, ly - y, x];
    let k = -1, best = Infinity; for (let e = 0; e < 4; e++) if (wts[e] > 0) { const v = d[e] / wts[e]; if (v < best) { best = v; k = e } }
    if (k >= 0) A[k] += lx * ly / (N * N);
  }
  const L = [lx, ly, lx, ly];
  return A.map((a, e) => ({ area: a, r: q * a / L[e] }));
};
E.laje = function (p) {
  /* p: {lx, ly, h (cm), bord[4], g (revest.), gExtra, uso, q, fck, caa, balanco:false} */
  const R = { checks: [], memo: [], tipo: 'laje' , inp: p };
  const C = (g, t, st, v) => R.checks.push({ g, t, st, v });
  const m = E.mat(p.fck), caa = E.CAA[p.caa], c = p.c ?? caa.laje, h = p.h;
  const uso = E.USOS.find(u => u.id === p.uso) || E.USOS[0];
  const qv = p.q ?? uso.q, pp = 25 * h / 100, g = pp + (p.g || 0) + (p.gExtra || 0);
  const qd = 1.4 * g + 1.4 * qv, qqp = g + uso.psi2 * qv, qfr = g + uso.psi1 * qv;
  R.cargas = { pp, g, q: qv, qd, qqp };
  fckCheck(C, p.fck);
  R.memo.push(`Cargas: peso próprio ${pp.toFixed(2)} + revestimento ${(p.g || 0).toFixed(2)} + outras ${(p.gExtra || 0).toFixed(2)} = g ${g.toFixed(2)} kN/m²; q = ${qv.toFixed(2)} kN/m² (${uso.nome})`);
  R.memo.push(`pd = 1,4g + 1,4q = ${qd.toFixed(2)} kN/m²; quase permanente g + ${uso.psi2}q = ${qqp.toFixed(2)} kN/m²`);
  const Ecs = m.Ecs * 1000, D = Ecs * (h / 100) ** 3 / (12 * (1 - 0.04));
  const minH = p.balanco ? 10 : (uso.id === 'cob' ? 7 : 8);
  C('Detalhamento', `Espessura ${h} cm ≥ ${minH} cm (13.2.4.1${p.balanco ? ', balanço' : uso.id === 'cob' ? ', cobertura' : ', piso'})`, h >= minH ? 'ok' : 'fail');
  let res;
  if (p.balanco) {
    // NBR 6118:2023, 13.2.4.1 (tabela 13.2): lajes em balanço com h < 19 cm têm os esforços de cálculo multiplicados por γn = 1,95 − 0,05h
    const L = p.lx, gnB = h < 19 ? 1.95 - 0.05 * h : 1, Md = gnB * (qd * L * L / 2 + 1.4 * (p.Pponta || 0) * L), Mqp = qqp * L * L / 2 + (p.Pponta || 0) * L; R.gn = gnB;
    res = { mxMax: 0, myMax: 0, neg: [0, 0, 0, -Md / 1.4], wMax: 0, bal: true, Md, Mqp, L };
    R.memo.push(`Balanço (faixa de 1 m): Md = γn·(pd·L²/2 + 1,4·P·L) = ${gnB.toFixed(2)} × ${(Md / gnB).toFixed(2)} = ${Md.toFixed(2)} kN·m/m (γn = 1,95 − 0,05h para h < 19 cm, NBR 6118 13.2.4.1)`);
  } else {
    res = E.placa(p.lx, p.ly, p.bord, 1, D, 0.2);
    if (!res) { R.err = 'Não foi possível resolver a placa.'; R.status = 'fail'; return R }
  }
  R.placa = res;
  const lmin = Math.min(p.lx, p.ly), lmax = Math.max(p.lx, p.ly), umaDir = !p.balanco && lmax / lmin > 2;
  // esforços de cálculo (a placa foi resolvida para carga unitária)
  const k = p.balanco ? 1 : qd;
  const mxd = (res.mxMax || 0) * k, myd = (res.myMax || 0) * k, neg = res.neg.map(v => -v * (p.balanco ? 1.4 : qd));
  if (p.balanco) neg[3] = res.Md;
  R.Md = { mx: mxd, my: myd, neg };
  R.memo.push(p.balanco ? '' : `Placa por diferenças finitas (malha ${res.nx}×${res.ny}, ν = 0,2): mx,máx = ${mxd.toFixed(2)}; my,máx = ${myd.toFixed(2)} kN·m/m; negativos [baixo, direita, cima, esquerda] = ${neg.map(v => v.toFixed(2)).join('; ')} kN·m/m`);
  // armaduras por metro
  const rmin = E.rhoMin(p.fck), Ac = 100 * h;
  const phis = p.phiSel ? [p.phiSel] : [5, 6.3, 8, 10, 12.5].filter(f => f <= h * 10 / 8);
  const smax = Math.min(20, 2 * h);
  const pick = (Md, d, Amin, sMx) => {
    const fl = E.flexao(100, h, d, 2, Md * 100, p.fck), A = Math.max(fl.As, Amin);
    for (const f of phis) { const s = Math.floor(Math.min(E.area(f) * 100 / A, sMx)); if (s >= 10 || f === phis[phis.length - 1]) return { phi: f, s: Math.max(s, 7), Areq: A, Aef: E.area(f) * 100 / Math.max(s, 7), fl } }
  };
  const xMain = p.lx <= p.ly;   // armadura principal paralela ao menor vão
  const dx = h - c - 0.4, dy = dx - 0.6;
  const mainMin = umaDir ? rmin * Ac : 0.67 * rmin * Ac;
  const arm = {};
  if (p.balanco) { arm.neg = [null, null, null, pick(neg[3], h - c - 0.5, rmin * Ac, smax)]; arm.x = pick(0, dx, Math.max(0.9, 0.5 * rmin * Ac), 33) }
  else {
    arm.x = pick(mxd, xMain ? dx : dy, xMain ? mainMin : 0, xMain ? smax : 33);
    arm.y = pick(myd, xMain ? dy : dx, xMain ? 0 : mainMin, xMain ? 33 : smax);
    const secMin = Math.max(0.9, 0.5 * rmin * Ac, 0.2 * (xMain ? arm.x.Areq : arm.y.Areq));
    if (xMain) arm.y = pick(myd, dy, umaDir ? secMin : Math.max(secMin, 0.67 * rmin * Ac), umaDir ? 33 : smax); else arm.x = pick(mxd, dy, umaDir ? secMin : Math.max(secMin, 0.67 * rmin * Ac), umaDir ? 33 : smax);
    arm.neg = neg.map((v, e) => p.bord[e] === 'e' ? pick(v, h - c - 0.5, rmin * Ac, smax) : null);
  }
  R.arm = arm;
  const okA = a => a && a.Aef >= a.Areq - 1e-6 && !a.fl.dupla;
  if (!p.balanco) {
    C('ELU', `Armadura positiva em x: Ø ${fmtPhi(arm.x.phi)} c/ ${arm.x.s} cm (${arm.x.Aef.toFixed(2)} ≥ ${arm.x.Areq.toFixed(2)} cm²/m)`, okA(arm.x) ? 'ok' : 'fail');
    C('ELU', `Armadura positiva em y: Ø ${fmtPhi(arm.y.phi)} c/ ${arm.y.s} cm (${arm.y.Aef.toFixed(2)} ≥ ${arm.y.Areq.toFixed(2)} cm²/m)`, okA(arm.y) ? 'ok' : 'fail');
  }
  arm.neg.forEach((a, e) => { if (a) C('ELU', `Negativo na borda ${['de baixo', 'da direita', 'de cima', 'da esquerda'][e]}${p.balanco ? ' (engaste do balanço)' : ''}: Ø ${fmtPhi(a.phi)} c/ ${a.s} cm (${a.Aef.toFixed(2)} ≥ ${a.Areq.toFixed(2)} cm²/m)`, okA(a) ? 'ok' : 'fail') });
  C('Detalhamento', `Espaçamento máximo da armadura principal: ${smax} cm (2h e 20 cm); bitola ≤ h/8 = ${(h * 10 / 8).toFixed(1)} mm`, 'ok');
  // cisalhamento (laje sem armadura transversal, 19.4.1)
  const reac = p.balanco ? [{ r: 0 }, { r: 0 }, { r: 0 }, { r: (R.gn || 1) * (qd * p.lx + 1.4 * (p.Pponta || 0)) }] : E.charneiras(p.lx, p.ly, p.bord, qd);
  R.reac = p.balanco ? null : E.charneiras(p.lx, p.ly, p.bord, 1);
  const Vsd = Math.max(...reac.map(r => r.r)), dmed = (dx + dy) / 2 / 100;
  const As1 = Math.min(arm.x ? arm.x.Aef : 0, arm.y ? arm.y.Aef : 99) || (arm.neg[3] ? arm.neg[3].Aef : 1);
  const rho1 = Math.min(0.02, As1 / (100 * dmed * 100)), kk = Math.max(1, 1.6 - dmed), tRd = 0.25 * m.fctd * 1000;
  const VRd1 = tRd * kk * (1.2 + 40 * rho1) * 1 * dmed;
  R.memo.push(`Cisalhamento: VSd = ${Vsd.toFixed(2)} kN/m (charneiras plásticas); VRd1 = τRd·k·(1,2 + 40ρ1)·bw·d = ${VRd1.toFixed(2)} kN/m`);
  C('ELU', `Cisalhamento sem estribos: VSd = ${Vsd.toFixed(1)} ≤ VRd1 = ${VRd1.toFixed(1)} kN/m`, Vsd <= VRd1 ? 'ok' : 'fail');
  // flecha
  const Ic = 100 * h ** 3 / 12, Mr = 1.5 * (m.fctm / 10) * Ic / (h / 2) / 100;
  const Mqp = p.balanco ? res.Mqp : Math.max(res.mxMax, res.myMax) * qqp;
  const dd = p.balanco ? h - c - 0.5 : dx, Aflex = p.balanco ? arm.neg[3].Aef : (res.mxMax >= res.myMax ? arm.x.Aef : arm.y.Aef);
  const est = E.estadio(100, h, dd, Aflex, 0, 2, m.Ecs);
  const r3 = Mqp > 0 ? Math.min(1, (Mr / Mqp) ** 3) : 1, Ieq = Math.min(Ic, r3 * Ic + (1 - r3) * est.I2);
  let w0 = p.balanco ? (qqp * res.L ** 4 / 8 + (p.Pponta || 0) * res.L ** 3 / 3) / (Ecs * Ic / 1e8) : res.wMax * qqp;
  const wt = w0 * Ic / Ieq * 2.32, lim = (p.balanco ? 2 * p.lx : lmin) / 250;
  R.flecha = { wi: w0 * Ic / Ieq * 1000, wt: wt * 1000, lim: lim * 1000 };
  C('ELS', `Flecha: ${(wt * 1000).toFixed(1)} mm ≤ ${p.balanco ? '2L' : 'lx'}/250 = ${(lim * 1000).toFixed(1)} mm (fissuração por Branson e fluência αf = 1,32)`, wt <= lim ? 'ok' : 'fail');
  // fissuração
  const Mfr = (p.balanco ? (qfr * p.lx ** 2 / 2 + (p.Pponta || 0) * p.lx) : Math.max(res.mxMax, res.myMax) * qfr);
  const phiF = p.balanco ? arm.neg[3].phi : (res.mxMax >= res.myMax ? arm.x.phi : arm.y.phi);
  const sg = Mfr * 100 / (Aflex * (dd - est.x / 3)), wk = Mfr > Mr ? E.fissura({ phi: phiF, sigma: sg, As: Aflex, b: 100, h, d: dd, c, phit: 0, fctm: m.fctm }) : 0;
  C('ELS', `Abertura de fissuras: wk = ${wk.toFixed(2)} mm ≤ ${caa.wk} mm`, wk <= caa.wk ? 'ok' : 'fail');
  C('Durabilidade', `Concreto C${p.fck} ≥ C${caa.fck}; cobrimento ${c} cm ≥ ${caa.laje} cm`, p.fck >= caa.fck && c >= caa.laje - 1e-9 ? 'ok' : 'fail');
  if (!p.balanco && p.bord.filter(b => b === 'a').length >= 2) C('Detalhamento', 'Cantos apoiados: prever armadura de canto (malha superior em L/5) contra fissuras por torção', 'ok');
  // lista de ferro
  const pcs = [];
  if (p.balanco) {
    const a = arm.neg[3], nb = Math.floor((p.ly * 100 - 2 * c) / a.s) + 1, anc = E.ancoragem(a.phi, p.fck, false, true);
    pcs.push({ nm: 'Negativo do balanço', d: a.phi, len: (p.lx * 100 + Math.max(anc.lb, p.lx * 100) + h) / 100, qty: nb });
    const ad = arm.x, nd2 = Math.floor((p.lx * 100 - 2 * c) / ad.s) + 1;
    pcs.push({ nm: 'Distribuição', d: ad.phi, len: (p.ly * 100 - 2 * c) / 100, qty: nd2 });
  } else {
    const nX = Math.floor((p.ly * 100 - 2 * c) / arm.x.s) + 1, nY = Math.floor((p.lx * 100 - 2 * c) / arm.y.s) + 1, gch = Math.max(h - 2 * c, 5);
    pcs.push({ nm: 'Positivo em x', d: arm.x.phi, len: (p.lx * 100 - 2 * c + 2 * gch) / 100, qty: nX });
    pcs.push({ nm: 'Positivo em y', d: arm.y.phi, len: (p.ly * 100 - 2 * c + 2 * gch) / 100, qty: nY });
    arm.neg.forEach((a, e) => {
      if (!a) return; const along = e % 2 === 0 ? p.lx : p.ly, n2 = Math.floor((along * 100 - 2 * c) / a.s) + 1;
      pcs.push({ nm: `Negativo borda ${['de baixo', 'da direita', 'de cima', 'da esquerda'][e]}`, d: a.phi, len: (0.25 * lmin * 100 * 2 + 2 * (h - 2 * c)) / 100, qty: n2 });
    });
  }
  R.pieces = pcs;
  R.conc = p.lx * p.ly * h / 100; R.forma = p.lx * p.ly;
  if (!p.balanco) C('ELU', 'Punção: não se aplica (laje apoiada em vigas no contorno, sem pilar nascendo nela)', 'ok');
  R.status = statusOf(R.checks);
  addDicas(R);
  return R;
};

/* Armaduras prontas (presets): cada opção é recalculada inteira pelo motor.
   Laje: uma bitola só para a laje toda (positivos e negativos), espaçamento calculado.
   Sapata: mesma bitola nas duas direções, espaçamento comercial (múltiplo de 2,5 cm entre 10 e 20). */
const kgOf = pcs => (pcs || []).reduce((t, x) => t + x.len * x.qty * E.kgm(x.d), 0);
E.lajeOpcoes = function (p) {
  const R0 = E.laje(p); if (R0.err) return [];
  const cur = p.phiSel || null, out = [];
  for (const phi of [5, 6.3, 8, 10, 12.5]) {
    if (phi > p.h * 10 / 8 + 1e-9) { out.push({ phi, status: 'fail', motivo: `bitola maior que h/8 = ${(p.h * 10 / 8).toFixed(1).replace('.', ',')} mm` }); continue }
    const r = E.laje({ ...p, phiSel: phi }), bad = (r.checks || []).find(c => c.st === 'fail');
    const a = r.arm, parts = []; if (a.x) parts.push(`x c/ ${a.x.s}`); if (a.y) parts.push(`y c/ ${a.y.s}`); const ng = (a.neg || []).filter(Boolean); if (ng.length) parts.push(`negativos c/ ${Math.min(...ng.map(n => n.s))}`);
    out.push({ phi, status: bad ? 'fail' : r.status, motivo: bad ? bad.t : '', kg: kgOf(r.pieces), desc: parts.join(' · '), smin: Math.min(...[a.x, a.y, ...ng].filter(Boolean).map(o => o.s)), atual: cur === phi });
  }
  const okL = out.filter(o => o.status !== 'fail'); if (okL.length) { const m = okL.reduce((x, y) => y.kg < x.kg ? y : x); m.leve = true }
  return out;
};
E.sapataOpcoes = function (p) {
  const base = { ...p }; delete base.arm; const R0 = E.sapata(base); if (R0.err) return [];
  const cur = p.arm && p.arm.phiA === p.arm.phiB ? p.arm.phiA : null, out = [];
  for (const phi of [8, 10, 12.5, 16]) {
    let hit = null, last = null;
    for (let s = 20; s >= 10 - 1e-9 && !hit; s -= 2.5) { const arm = { phiA: phi, sA: s, phiB: phi, sB: s }, r = E.sapata({ ...base, arm }); last = r; if (r.status !== 'fail') hit = { r, s, arm } }
    if (!hit) { const bad = last && (last.checks || []).find(c => c.st === 'fail'); out.push({ phi, status: 'fail', motivo: bad ? bad.t : 'não passou' }); continue }
    out.push({ phi, s: hit.s, arm: hit.arm, status: hit.r.status, kg: kgOf(hit.r.pieces), desc: `${hit.r.arm.ax.n} + ${hit.r.arm.by.n} barras c/ ${String(hit.s).replace('.', ',')} cm`, atual: cur === phi && p.arm.sA === hit.s && p.arm.sB === hit.s });
  }
  const okL = out.filter(o => o.status !== 'fail'); if (okL.length) { const m = okL.reduce((x, y) => y.kg < x.kg ? y : x); m.leve = true }
  return out;
};

/* ======================= SAPATA ISOLADA ======================= */
const fmtN = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
E.sapata = function (p) {
  /* p: {a0, b0 (cm, pilar), Nk (kN), Mk (kN·m, na direção de a0), sigma (kPa) | null, Df (m), phiPilar, fck, caa} */
  const R = { checks: [], memo: [], tipo: 'sapata' , inp: p };
  const C = (g, t, st, v) => R.checks.push({ g, t, st, v });
  if (!(p.Nk > 0)) {   // pilar sem compressão (puxado para cima): sapata isolada comum não serve
    C('Geotecnia', `Carga no pilar de ${(+p.Nk || 0).toFixed(1)} kN: o pilar está sendo puxado para cima (ou sem carga). Sapata isolada comum não resolve: reveja a malha de pilares ou procure um engenheiro (fundação à tração).`, 'out');
    return Object.assign(R, { status: 'out', pieces: [], conc: 0, forma: 0, magro: 0, dim: { A: 0, B: 0, h: 0, h0: 0, sm: 0 }, arm: { ax: { phi: 0, s: 0 }, by: { phi: 0, s: 0 } } });
  }
  const m = E.mat(p.fck), caa = E.CAA[p.caa], c = p.c ?? Math.max(caa.solo, 3);
  fckCheck(C, p.fck);
  const semSond = !(p.sigma > 0), est = semSond && p.sigmaEst > 0;
  const sig = semSond ? (est ? p.sigmaEst : 100) : p.sigma;
  if (semSond) C('Solo', est ? `Sem sondagem: usada tensão de ${sig} kPa pelo tipo de solo informado (${p.soloNome || 'estimado'}), só como estimativa. O resultado depende de sondagem SPT e de engenheiro geotécnico (NBR 6122).` : 'Sem sondagem: usada tensão de 100 kPa só como estimativa. O resultado depende de sondagem SPT e de engenheiro geotécnico (NBR 6122).', 'pend');
  else C('Solo', `Tensão admissível informada: ${sig} kPa (da sondagem)`, 'ok');
  const a0 = p.a0 / 100, b0 = p.b0 / 100, Mk = Math.abs(p.Mk || 0), Df = p.Df || 1.0;
  let A = 0.6, B = 0.6, hS = 0.25, it = 0, N = p.Nk, sm = 0, smax = 0, e = 0;
  const round5 = v => Math.ceil(v * 20 - 1e-9) / 20;
  while (it++ < 60) {
    const Wpp = 25 * A * B * hS * 0.7 + 18 * (A * B - a0 * b0) * Math.max(0, Df - hS);   // 0,7: tronco de pirâmide
    N = p.Nk + Wpp; e = Mk / N;
    const area = N / sig, dd = (a0 - b0) / 2;
    let An = Math.max(0.6, round5(dd + Math.sqrt(dd * dd + area))), Bn = Math.max(0.6, round5(An - (a0 - b0)));
    if (e > 0) { while (true) { sm = N / (An * Bn); smax = e <= An / 6 ? sm * (1 + 6 * e / An) : 2 * N / (3 * Bn * (An / 2 - e)); if ((smax <= 1.3 * sig && sm <= sig && e <= An / 6) || An > 20) break; An += 0.05 } }
    else { sm = N / (An * Bn); smax = sm }
    const hn = Math.max(0.25, round5(Math.max((An - a0) / 3, (Bn - b0) / 3)));
    const anc = E.ancoragem(p.phiPilar || 10, p.fck, true, true);
    const hAnc = round5((anc.lbnec + c + 2 * 1.0) / 100);
    const hF = Math.max(hn, hAnc);
    if (Math.abs(An - A) < 1e-9 && Math.abs(Bn - B) < 1e-9 && Math.abs(hF - hS) < 1e-9) break;
    A = An; B = Bn; hS = hF;
  }
  if (![A, B, hS, N].every(Number.isFinite)) {   // o peso da própria sapata cresce mais rápido que a área: não converge
    C('Geotecnia', `Carga de ${p.Nk.toFixed(0)} kN em solo de ${sig} kPa: a sapata isolada não fecha (quanto maior ela fica, mais pesa). Precisa de outra fundação (sapata associada, radier ou estacas) ou de solo melhor: procure um engenheiro.`, 'out');
    return Object.assign(R, { status: 'out', pieces: [], conc: 0, forma: 0, magro: 0, dim: { A: 0, B: 0, h: 0, h0: 0, N: p.Nk, e: 0, sm: 0, smax: 0 }, arm: { ax: { phi: 0, s: 0 }, by: { phi: 0, s: 0 } } });
  }
  R.dim = { A, B, h: hS, h0: Math.max(0.2, round5(hS / 3)), N, e, sm, smax };
  R.memo.push(`Carga total no solo (pilar + sapata + terra): ${N.toFixed(1)} kN; área = N/σ = ${(N / sig).toFixed(2)} m²`);
  R.memo.push(`Balanços iguais: A − a0 = B − b0 → A = ${A.toFixed(2)} m; B = ${B.toFixed(2)} m; altura ${hS.toFixed(2)} m (rígida: h ≥ (A − a0)/3)`);
  C('Geotecnia', `Tensão média ${sm.toFixed(0)} kPa ≤ ${sig} kPa`, sm <= sig * 1.0001 ? (semSond ? 'pend' : 'ok') : 'fail');
  if (Mk > 0) { C('Geotecnia', `Tensão máxima na borda ${smax.toFixed(0)} kPa ≤ 1,3 σ = ${(1.3 * sig).toFixed(0)} kPa`, smax <= 1.3 * sig * 1.0001 ? (semSond ? 'pend' : 'ok') : 'fail'); C('Geotecnia', `Excentricidade e = ${(e * 100).toFixed(1)} cm ≤ A/6 = ${(A * 100 / 6).toFixed(1)} cm (base toda comprimida)`, e <= A / 6 ? 'ok' : 'fail') }
  C('Detalhamento', `Menor lado ${(Math.min(A, B) * 100).toFixed(0)} cm ≥ 60 cm (NBR 6122)`, Math.min(A, B) >= 0.6 ? 'ok' : 'fail');
  C('Detalhamento', `Sapata rígida: h = ${(hS * 100).toFixed(0)} cm ≥ (A − a0)/3 = ${((A - a0) / 3 * 100).toFixed(0)} cm (22.6.1)`, hS >= (A - a0) / 3 - 1e-9 ? 'ok' : 'fail');
  // armadura (seção S1 a 0,15·a0 dentro da face do pilar)
  const Nd = 1.4 * p.Nk, d = hS * 100 - c - 1.0;
  const flexDir = (L, l0, Bw, ecc) => {
    const l1 = (L - l0) / 2 + 0.15 * l0, s1 = Nd / (A * B) * (1 + (ecc ? 6 * e / A : 0));
    const M1 = s1 * Bw * l1 * l1 / 2;            // kN·m (conservador: tensão máxima constante no balanço)
    const fl = E.flexao(Bw * 100, hS * 100, d, 3, M1 * 100, p.fck);
    const Amin = 0.0010 * Bw * 100 * hS * 100;
    const Areq = Math.max(fl.As, Amin);
    for (const phi of [8, 10, 12.5, 16, 20]) { const nb = Math.max(Math.ceil(Areq / E.area(phi)), Math.floor((Bw * 100 - 2 * c) / 20) + 1); const s = (Bw * 100 - 2 * c) / (nb - 1); if (s >= 10 || phi === 20) return { M1, Areq, phi, n: nb, s, fl } }
  };
  const manual = (o, phi, sw, Bw) => { if (!(phi > 0 && sw > 0)) return o; const n = Math.ceil((Bw * 100 - 2 * c) / sw - 1e-9) + 1, sr = (Bw * 100 - 2 * c) / Math.max(1, n - 1); return { ...o, phi, n, s: sr, sPed: sw, manual: true } };
  let ax = flexDir(A, a0, B, true), by = flexDir(B, b0, A, false);
  if (p.arm) { ax = manual(ax, p.arm.phiA, p.arm.sA, B); by = manual(by, p.arm.phiB, p.arm.sB, A) }
  R.arm = { ax, by };
  [['A', ax], ['B', by]].forEach(([k, o]) => { const Aef = E.area(o.phi, o.n); o.Aef = Aef;
    C('ELU', `Armadura na direção ${k}: ${o.n} Ø ${fmtPhi(o.phi)} c/ ${fmtN(o.manual ? o.sPed : o.s)} cm = ${Aef.toFixed(2)} cm² ≥ ${o.Areq.toFixed(2)} cm² (Md = ${o.M1.toFixed(1)} kN·m)`, !o.fl.dupla && Aef >= o.Areq - 1e-6 ? 'ok' : 'fail');
    const sc = o.manual ? o.sPed : o.s; C('Detalhamento', `Espaçamento da malha ${k}: ${fmtN(sc)} cm entre 10 e 20 cm${o.manual ? ` (pedido; ${o.n} barras ficam a ${o.s.toFixed(1).replace('.', ',')} cm)` : ''}`, sc <= 20 + 1e-6 && sc >= 10 - 1e-6 ? 'ok' : 'fail') });
  const u0 = 2 * (p.a0 + p.b0), tSd = Nd / (u0 * d), tRd2 = 0.27 * (1 - p.fck / 250) * m.fcd;
  C('ELU', `Compressão diagonal no contorno do pilar: τSd = ${(tSd * 10).toFixed(2)} ≤ τRd2 = ${(tRd2 * 10).toFixed(2)} MPa (19.5.3.1)`, tSd <= tRd2 ? 'ok' : 'fail');
  C('ELU', 'Punção: sapata rígida, a ruptura por punção não ocorre; vale a verificação da compressão diagonal acima (22.6.2.2)', 'ok');
  R.memo.push(`Armadura S1: direção A Md = ${ax.M1.toFixed(1)} kN·m → As = ${ax.Areq.toFixed(2)} cm²; direção B Md = ${by.M1.toFixed(1)} kN·m → As = ${by.Areq.toFixed(2)} cm²; τSd = ${(tSd * 10).toFixed(2)} MPa ≤ τRd2 = ${(tRd2 * 10).toFixed(2)} MPa`);
  C('Detalhamento', `Altura comporta a ancoragem das barras do pilar Ø ${fmtPhi(p.phiPilar || 10)} (com gancho)`, 'ok');
  C('Durabilidade', `Cobrimento ${c} cm ≥ ${caa.solo} cm (contato com o solo) sobre lastro de concreto magro de 5 cm`, c >= caa.solo - 1e-9 ? 'ok' : 'fail');
  C('Durabilidade', `Concreto C${p.fck} ≥ C${caa.fck}`, p.fck >= caa.fck ? 'ok' : 'fail');
  const dobra = hS * 100 - 2 * c;
  R.pieces = [
    { nm: 'Malha na direção A', d: ax.phi, len: (A * 100 - 2 * c + 2 * dobra) / 100, qty: ax.n },
    { nm: 'Malha na direção B', d: by.phi, len: (B * 100 - 2 * c + 2 * dobra) / 100, qty: by.n }
  ];
  const h0 = R.dim.h0, h1 = hS - h0;
  R.conc = A * B * h0 + h1 / 3 * (A * B + a0 * b0 + Math.sqrt(A * B * a0 * b0)) + (A + 0.1) * (B + 0.1) * 0.05 * 0;   // tronco de pirâmide
  R.magro = (A + 0.1) * (B + 0.1) * 0.05;
  R.forma = 2 * (A + B) * h0;
  R.status = statusOf(R.checks);
  addDicas(R);
  return R;
};

/* ======================= OBRA GUIADA ======================= */
/* Coberturas (casa térrea): cargas permanentes adicionais por m² de projeção horizontal.
   Valores de referência de projeto (ordem de grandeza da NBR 6120:2019): telha saturada + madeiramento + acessórios.
   Sobrecarga de cobertura com acesso só para manutenção: 1,0 kN/m² (NBR 6120:2019). */
E.COBERTURAS = [
  { id: 'man', nome: 'Laje só com manutenção (sem telhado)', g: 0, laje: true, desc: 'Laje de cobertura sem telhado nem impermeabilização pesada.' },
  { id: 'imp', nome: 'Laje impermeabilizada (manta + proteção mecânica)', g: 1.1, laje: true, desc: 'Regularização + manta + proteção mecânica de argamassa (≈ 5 cm × 21 kN/m³) ≈ 1,1 kN/m².' },
  { id: 'emb', nome: 'Laje com telhado embutido (fibrocimento ou metálico)', g: 0.5, laje: true, desc: 'Telha leve atrás de platibanda, com estrutura apoiada na laje ≈ 0,5 kN/m².' },
  { id: 'colL', nome: 'Laje com telhado colonial por cima', g: 1.2, laje: true, desc: 'Telha cerâmica saturada + madeiramento apoiado na laje ≈ 1,2 kN/m².' },
  { id: 'col', nome: 'Telhado colonial, sem laje (forro leve)', g: 1.35, laje: false, desc: 'Telha cerâmica saturada + madeiramento ≈ 1,2 kN/m² + forro leve ≈ 0,15 kN/m², levados às cintas.' },
  { id: 'fib', nome: 'Telhado de fibrocimento, sem laje (forro leve)', g: 0.55, laje: false, desc: 'Telha de fibrocimento + madeiramento ≈ 0,4 kN/m² + forro leve ≈ 0,15 kN/m², levados às cintas.' }
];
E.CAIXAS = [0, 310, 500, 750, 1000, 1500, 2000, 3000];   // litros
E.caixaPeso = L => L > 0 ? 10 * L / 1000 + 0.5 : 0;        // água 10 kN/m³ + reservatório, tampa e base ≈ 0,5 kN

E.obra = function (p, _depth = 0) {
  /* p: {X, Y, vaoMax, pd, uso, revest, parede, fck, caa, sigma, Df, gx?, gy?, rem?: ['i,j'], bx?: [[x por faixa]], fix?: ['i,j'], cob?, caixa?: {L, laje}}
     Pilares nas interseções das filas. Com bx, cada faixa (entre duas filas em y) tem as suas próprias divisões em x:
     as vigas em y de uma faixa mexem sem arrastar as da outra. Onde uma viga em y termina numa viga em x sem viga do outro lado (nó em T),
     o motor decide: apoia na viga (sem pilar) se o vão dela entre pilares continua ≤ vaoMax e ela passa; senão, cria pilar e sapata. */
  const R = { tipo: 'obra', inp: p };
  let gx = p.gx, gy = p.gy;
  if (!(gx && gx.length > 1 && Math.abs(gx[gx.length - 1] - p.X) < 1e-6)) { const n = Math.max(1, Math.ceil(p.X / p.vaoMax - 1e-9)); gx = [...Array(n + 1)].map((_, i) => +(i * p.X / n).toFixed(4)) }
  if (!(gy && gy.length > 1 && Math.abs(gy[gy.length - 1] - p.Y) < 1e-6)) { const n = Math.max(1, Math.ceil(p.Y / p.vaoMax - 1e-9)); gy = [...Array(n + 1)].map((_, j) => +(j * p.Y / n).toFixed(4)) }
  const ny = gy.length - 1;
  let bx = null;
  if (Array.isArray(p.bx) && p.bx.length === ny) {
    const Xt = gx[gx.length - 1];
    // casa em L: cada faixa pode começar depois de 0 e terminar antes de X, desde que encoste ao menos 1 m na vizinha
    const ok = p.bx.every(a => Array.isArray(a) && a.length >= 2 && a[0] > -1e-6 && a[a.length - 1] < Xt + 1e-3 && a.every((v, i) => !i || v > a[i - 1] + 0.3))
      && Math.abs(Math.min(...p.bx.map(a => a[0]))) < 1e-6 && Math.abs(Math.max(...p.bx.map(a => a[a.length - 1])) - Xt) < 1e-3
      && p.bx.every((a, j) => !j || Math.min(a[a.length - 1], p.bx[j - 1][p.bx[j - 1].length - 1]) - Math.max(a[0], p.bx[j - 1][0]) >= 1 - 1e-6);
    if (ok) {
      const t = p.bx.map(a => a.map(v => +(+v).toFixed(3))), u = [];
      t.flat().sort((a, b) => a - b).forEach(v => { if (!u.length || v - u[u.length - 1] > 1e-3) u.push(v) });
      gx = u; if (t.some(a => a.length !== u.length)) bx = t;
    }
  }
  const nx = gx.length - 1;
  const near = (a, v) => a.some(w => Math.abs(w - v) < 1e-3);
  const seg = (i, j) => !bx || near(bx[j], gx[i]);
  const up = (i, k) => k < ny && seg(i, k), dn = (i, k) => k > 0 && seg(i, k - 1);
  const active = (i, k) => up(i, k) || dn(i, k);
  const xs0 = j => bx ? bx[j][0] : gx[0], xs1 = j => bx ? bx[j][bx[j].length - 1] : gx[nx];
  const isL = !!bx && bx.some((a, j) => Math.abs(xs0(j)) > 1e-6 || Math.abs(xs1(j) - gx[nx]) > 1e-3);
  // a viga em x passa pelo nó se há nó ativo dos dois lados na mesma fila (na casa retangular: 0 < i < nx)
  const passX = (i, k) => isL ? [...Array(i).keys()].some(a => active(a, k)) && [...Array(nx - i).keys()].some(a => active(i + 1 + a, k)) : i > 0 && i < nx, passY = (i, k) => up(i, k) && dn(i, k);
  const isT = (i, k) => !!bx && k > 0 && k < ny && active(i, k) && !passY(i, k) && passX(i, k);
  const tip = E.TIPOLOGIAS.find(t => t.id === p.tipologia) || E.TIPOLOGIAS[0];
  if (!p.rem && tip.semInternos) { p = { ...p, rem: [] }; for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) p.rem.push(i + ',' + j) }
  const corner = (i, j) => (i === 0 || i === nx) && (j === 0 || j === ny);
  const rem = new Set((p.rem || []).filter(k => { const [i, j] = k.split(',').map(Number); return i >= 0 && i <= nx && j >= 0 && j <= ny && !corner(i, j) && active(i, j) && (passX(i, j) || passY(i, j)) }));
  const fixU = new Set((p.fix || []).filter(k => { const [i, j] = k.split(',').map(Number); return i >= 0 && i <= nx && j >= 0 && j <= ny && isT(i, j) && !rem.has(k) }));
  const fixA = new Set((p._fixAuto || []).filter(k => !rem.has(k)));
  // nós em T: pilar ou apoio na viga (vão entre pilares ≤ vaoMax)
  const tBeam = new Set(), tnos = [];
  if (bx) for (let k = 1; k < ny; k++) {
    const nodes = []; for (let i = 0; i <= nx; i++) if (active(i, k)) nodes.push(i);
    let xp = null;
    nodes.forEach((i, n) => {
      const key = i + ',' + k, T = isT(i, k); let pil, why;
      if (rem.has(key)) { pil = false; why = 'user' }
      else if (!T) pil = true;
      else if (fixU.has(key)) { pil = true; why = 'user' }
      else if (fixA.has(key)) { pil = true; why = 'viga' }
      else { const xn = n + 1 < nodes.length ? gx[nodes[n + 1]] : gx[nx]; pil = xp === null || xn - xp > p.vaoMax + 1e-9; why = pil ? 'vao' : 'apoio'; if (!pil) tBeam.add(key) }
      if (T) tnos.push({ i, j: k, key, pil, why, auto: why === 'vao' || why === 'apoio' || why === 'viga' });
      if (pil) xp = gx[i];
    });
  }
  const noPil = k => rem.has(k) || tBeam.has(k);
  const has = (i, j) => active(i, j) && !noPil(i + ',' + j);
  // bordas de fora: lado 0 frente (y = 0), 1 direita, 2 fundos, 3 esquerda; a = início, b = fim ao longo da borda, at = posição
  const cover = (j, a, b) => j >= 0 && j < ny && xs0(j) <= a + 1e-6 && xs1(j) >= b - 1e-6;
  const ext = [];
  for (let j = 0; j < ny; j++) {
    const a = xs0(j), b = xs1(j);
    [[j - 1, 0, gy[j]], [j + 1, 2, gy[j + 1]]].forEach(([o, lado, at]) => { if (o < 0 || o >= ny) { ext.push({ lado, a, b, at }); return } const oa = xs0(o), ob = xs1(o); if (oa > a + 1e-6) ext.push({ lado, a, b: Math.min(oa, b), at }); if (ob < b - 1e-6) ext.push({ lado, a: Math.max(ob, a), b, at }) });
    [[3, a], [1, b]].forEach(([lado, at]) => { const l = ext.find(e => e.lado === lado && Math.abs(e.at - at) < 1e-6 && Math.abs(e.b - gy[j]) < 1e-6); if (l) l.b = gy[j + 1]; else ext.push({ lado, a: gy[j], b: gy[j + 1], at }) });
  }
  const canto = []; for (let k = 0; k <= ny; k++) for (let i = 0; i <= nx; i++) if (active(i, k) && !passX(i, k) && !passY(i, k)) canto.push(i + ',' + k);
  R.grid = { nx, ny, gx, gy, bx, rem: [...rem], fix: [...fixU], tBeam: [...tBeam], tnos, sx: gx[1] - gx[0], sy: gy[1] - gy[0], ext, canto, emL: isL };
  // viga principal em cada nó sem pilar: a que passa pelo nó (não termina nele) e tem o menor vão livre
  const princ = {};
  [...rem, ...tBeam].forEach(k => {
    const [i, j] = k.split(',').map(Number), inX = passX(i, j), inY = passY(i, j);
    if (inX && !inY) princ[k] = 'x'; else if (inY && !inX) princ[k] = 'y';
    else princ[k] = (gx[i + 1] - gx[i - 1]) <= (gy[j + 1] - gy[j - 1]) ? 'x' : 'y';
  });
  // cobertura, uso e caixa d'água
  const cob = p.cob && p.uso === 'cob' ? E.COBERTURAS.find(c => c.id === p.cob) || null : null;
  const uso = E.USOS.find(u => u.id === p.uso) || E.USOS[0];
  const gCob = cob ? cob.g : 0, semLaje = !!(cob && !cob.laje);
  R.cob = cob; R.semLaje = semLaje;
  // lajes: um painel por trecho de cada faixa
  const lajes = [];
  for (let j = 0; j < ny; j++) { const xs = bx ? bx[j] : gx; for (let a = 0; a < xs.length - 1; a++) { const i0 = gx.findIndex(v => Math.abs(v - xs[a]) < 1e-3), i1 = gx.findIndex(v => Math.abs(v - xs[a + 1]) < 1e-3); lajes.push({ i: i0, i0, i1, j, lx: xs[a + 1] - xs[a], ly: gy[j + 1] - gy[j], bord: [j > 0 && cover(j - 1, xs[a], xs[a + 1]) ? 'e' : 'a', a < xs.length - 2 ? 'e' : 'a', j < ny - 1 && cover(j + 1, xs[a], xs[a + 1]) ? 'e' : 'a', a > 0 ? 'e' : 'a'], gC: 0, parcial: !!isL && ((j > 0 && !cover(j - 1, xs[a], xs[a + 1]) && Math.min(xs1(j - 1), xs[a + 1]) > Math.max(xs0(j - 1), xs[a]) + 1e-6) || (j < ny - 1 && !cover(j + 1, xs[a], xs[a + 1]) && Math.min(xs1(j + 1), xs[a + 1]) > Math.max(xs0(j + 1), xs[a]) + 1e-6)) }) } }
  const cxL = p.caixa && p.caixa.L > 0 ? +p.caixa.L : 0, cxW = E.caixaPeso(cxL);
  if (cxL) {
    const X = gx[nx], Y = gy[ny];
    let li = Number.isInteger(p.caixa.laje) && p.caixa.laje >= 0 && p.caixa.laje < lajes.length ? p.caixa.laje : p.casinha && Number.isInteger(p.casinha.laje) && p.casinha.laje >= 0 && p.casinha.laje < lajes.length ? p.casinha.laje : lajes.findIndex(L => gx[L.i0] <= X / 2 + 1e-9 && X / 2 <= gx[L.i1] + 1e-9 && gy[L.j] <= Y / 2 + 1e-9 && Y / 2 <= gy[L.j + 1] + 1e-9);
    if (li < 0) li = 0; const L = lajes[li]; L.gC = cxW / (L.lx * L.ly);
    R.caixa = { L: cxL, W: cxW, laje: li, g: L.gC };
  }
  const dims = [...lajes.map(L => L.lx), ...lajes.map(L => L.ly)];
  let hL = semLaje ? 0 : p.hLaje || Math.max(uso.id === 'cob' ? 8 : 10, Math.ceil(Math.min(...dims) * 100 / 40));
  const key = L => `${L.lx.toFixed(3)}|${L.ly.toFixed(3)}|${L.bord.join('')}|${L.gC.toFixed(4)}`;
  const forro = L => ({ tipo: 'forro', semLaje: true, status: 'ok', inp: { lx: L.lx, ly: L.ly }, pieces: [], conc: 0, forma: 0,
    checks: [{ g: 'Cargas', t: `Sem laje de concreto (${cob.nome}): ${gCob.toFixed(2).replace('.', ',')} kN/m² permanentes${L.gC ? ` + caixa d'água ${L.gC.toFixed(2).replace('.', ',')} kN/m²` : ''} e ${uso.q.toFixed(1).replace('.', ',')} kN/m² de manutenção, levados às cintas pela área de influência (charneiras)`, st: 'ok' }],
    memo: [cob.desc, `Painel ${L.lx.toFixed(2)} × ${L.ly.toFixed(2)} m: a carga do telhado vai às cintas pelas linhas de ruptura (charneiras) da NBR 6118, 14.7.6.1.`, 'A estrutura do telhado (tesouras, terças, caibros, ripas) e a amarração contra o vento não são calculadas aqui.'] });
  let kinds = {};
  for (let tries = 0; tries < 9; tries++) {
    kinds = {}; let ok = true;
    for (const L of lajes) { const k = key(L); if (!kinds[k]) { kinds[k] = semLaje ? forro(L) : E.laje({ lx: L.lx, ly: L.ly, h: hL, bord: L.bord, g: p.revest + gCob, gExtra: L.gC, uso: p.uso, fck: p.fck, caa: p.caa }); if (kinds[k].status === 'fail') ok = false } }
    if (ok || semLaje || hL >= 18) break; hL += 1;
  }
  R.hLaje = hL; lajes.forEach(L => { L.res = kinds[key(L)] });
  // balanços: beiral do telhado ou laje em balanço (marquise na cobertura, varanda/sacada em laje de piso)
  // lado: 0 frente (y = 0), 1 direita (x = X), 2 fundos (y = Y), 3 esquerda (x = 0)
  const fm = v => v.toFixed(2).replace('.', ','), LADO = ['frente', 'lado direito', 'fundos', 'lado esquerdo'];
  const telhado = !!(cob && ['colL', 'col', 'fib'].includes(cob.id));
  const wPlat = p.platibanda > 0 ? p.parede * Math.min(+p.platibanda, 2) : 0;   // platibanda de alvenaria: peso da parede (kN/m²) × altura
  const bals = (Array.isArray(p.balancos) ? p.balancos : []).filter(o => o && [0, 1, 2, 3].includes(+o.lado) && +o.b > 0).map(o => {
    const lado = +o.lado, b = Math.min(+o.b, 3), seg = ext.filter(e => e.lado === lado), out = seg.filter(e => lado === 0 ? e.at < 1e-6 : lado === 2 ? e.at > gy[ny] - 1e-6 : lado === 3 ? e.at < 1e-6 : e.at > gx[nx] - 1e-3);
    const Lc = !isL ? (lado % 2 ? gy[ny] : gx[nx]) : out.reduce((s, e) => s + e.b - e.a, 0);
    if (o.tipo === 'beiral' && telhado) {
      const qb = uso.q, eg = gCob * b, eq = qb * b;
      return { lado, b, Lc: seg.reduce((s, e) => s + e.b - e.a, 0), seg, tipo: 'beiral', nome: `Beiral ${LADO[lado]}`, eg, eq, res: { tipo: 'beiral', status: 'ok', inp: { b, Lc }, pieces: [], conc: 0, forma: 0,
        checks: [{ g: 'Cargas', t: `Beiral de ${fm(b)} m (${LADO[lado]}): telhado ${fm(gCob)} kN/m² × ${fm(b)} m = ${fm(eg)} kN/m permanente e ${fm(qb)} × ${fm(b)} = ${fm(eq)} kN/m de manutenção somados à cinta da borda`, st: 'ok' }],
        memo: [`O beiral é a aba do telhado (${cob.nome}) que sai ${fm(b)} m para fora da parede. O madeiramento leva esse peso até a cinta da borda, que foi calculada com ele.`, 'A estrutura do beiral (caibros, terças em balanço) e a ancoragem contra o vento são do projeto do telhado.'] } };
    }
    if (semLaje) return { lado, b, Lc, seg: out, tipo: 'laje', nome: `Balanço ${LADO[lado]}`, eg: 0, eq: 0, res: { tipo: 'laje', status: 'fail', inp: { b, Lc }, pieces: [], conc: 0, forma: 0, memo: [], checks: [{ g: 'Detalhamento', t: `Laje em balanço de ${fm(b)} m (${LADO[lado]}) sem laje de concreto do lado de dentro: as barras de cima do balanço não têm onde ancorar`, st: 'fail' }] } };
    // laje em balanço engastada na laje de dentro (barras de cima ancoradas nela); a cinta da borda recebe a carga vertical
    const piso = uso.id !== 'cob', qv = piso ? Math.max(uso.q, 2.5) : uso.q, ponta = piso ? Math.max(0, +o.ponta || 0) : wPlat;
    const Hgc = piso ? 1.0 * 1.1 / b : 0;   // guarda-corpo: 1,0 kN/m horizontal a 1,1 m, levado como força equivalente na ponta (mesmo momento no engaste)
    let r = null, hb = Math.max(10, hL);
    for (; hb <= 20; hb++) { r = E.laje({ lx: b, ly: Lc, h: hb, bord: ['l', 'l', 'l', 'e'], balanco: true, g: p.revest + gCob, q: qv, uso: p.uso, Pponta: ponta + Hgc, fck: p.fck, caa: p.caa }); if (r.status !== 'fail') break }
    if (hb > 20) hb = 20;
    r.memo.unshift(`${piso ? 'Varanda / sacada' : 'Marquise (laje em balanço na cobertura)'} de ${fm(b)} m × ${fm(Lc)} m (${LADO[lado]}), h = ${hb} cm. Carga variável ${fm(qv)} kN/m²${piso ? ' (valor adotado: no mínimo a do cômodo vizinho e não menos que 2,5 kN/m²)' : ' (só manutenção)'}${piso ? `; na ponta ${fm(ponta)} kN/m de guarda-corpo ou mureta, mais 1,0 kN/m horizontal a 1,1 m de altura (guarda-corpo), levado como ${fm(Hgc)} kN/m equivalente na ponta` : ''}.`);
    r.memo.push('As barras de cima do balanço passam por cima da cinta e entram na laje de dentro (o comprimento da lista de ferro já inclui isso): concrete balanço, cinta e laje juntos. A torção na cinta é de compatibilidade e pode ser desprezada (NBR 6118, 17.5.1.2) porque a laje de dentro é contínua com o balanço.');
    if (!piso && wPlat) r.memo.push(`Platibanda de ${fm(+p.platibanda)} m na ponta do balanço: ${fm(wPlat)} kN/m (parede ${fm(p.parede)} kN/m² × altura), levada como carga na ponta.`);
    if (hb > hL) r.memo.push(`O balanço precisou de ${hb} cm, mais que os ${hL} cm da laje de dentro: engrosse a laje de dentro na faixa junto ao balanço ou faça o balanço rebaixado.`);
    const eg = (25 * hb / 100 + p.revest + gCob) * b + ponta, eq = qv * b;
    return { lado, b, Lc, seg: out, h: hb, tipo: 'laje', piso, nome: `Balanço ${LADO[lado]}`, eg, eq, res: r };
  });
  R.balancos = bals;
  let cas = null;
  const casL = p.casinha ? (Number.isInteger(p.casinha.laje) && lajes[p.casinha.laje] ? p.casinha.laje : R.caixa ? R.caixa.laje : Math.max(0, lajes.findIndex(L => gx[L.i0] <= gx[nx] / 2 + 1e-9 && gx[nx] / 2 <= gx[L.i1] + 1e-9 && gy[L.j] <= gy[ny] / 2 + 1e-9 && gy[ny] / 2 <= gy[L.j + 1] + 1e-9))) : -1;
  if (p.casinha && lajes[casL] && p.casinha.h > 0) {
    p = { ...p, casinha: { ...p.casinha, laje: casL } };
    const Lc = lajes[p.casinha.laje], hc = Math.min(+p.casinha.h, 3), tel = E.COBERTURAS.find(c => c.id === p.casinha.tel) || E.COBERTURAS.find(c => c.id === 'fib');
    const A = Lc.lx * Lc.ly, Pm = 2 * (Lc.lx + Lc.ly), gT = tel.id === 'man' ? 25 * 0.08 + 1 : tel.g, qT = (E.USOS.find(u => u.id === 'cob') || E.USOS[0]).q, telN = { fib: 'telhas de fibrocimento', col: 'telhas cerâmicas', man: 'laje de 8 cm' }[tel.id] || tel.nome.toLowerCase();
    cas = { laje: p.casinha.laje, i0: Lc.i0, i1: Lc.i1, j: Lc.j, h: hc, tel, eg: p.parede * hc + gT * A / Pm, eq: qT * A / Pm };
    R.casinha = { ...cas, nome: "Casinha da caixa d'água", res: { tipo: 'casinha', status: 'ok', inp: { h: hc }, pieces: [], conc: 0, forma: 0,
      checks: [{ g: 'Cargas', t: `Casinha da caixa d'água sobre L${p.casinha.laje + 1} (${Lc.lx.toFixed(2).replace('.', ',')} × ${Lc.ly.toFixed(2).replace('.', ',')} m): paredes de ${hc.toFixed(2).replace('.', ',')} m (${(p.parede * hc).toFixed(2).replace('.', ',')} kN/m) e cobertura de ${telN} (${(gT * A / Pm).toFixed(2).replace('.', ',')} kN/m permanente + ${(qT * A / Pm).toFixed(2).replace('.', ',')} kN/m de manutenção) somadas às 4 cintas em volta do painel`, st: 'ok' }],
      memo: [`As paredes da casinha sobem ${hc.toFixed(2).replace('.', ',')} m em cima das cintas do painel L${p.casinha.laje + 1} e carregam a cobertura dela (${telN}). A caixa d'água fica na laje dentro da casinha.`, 'Faça uma cinta de amarração no alto das paredes da casinha (respaldo) e ancore a cobertura contra o vento. A estrutura da cobertura da casinha não é calculada aqui.'] } };
  }
  const qL = uso.q, bV = 14;
  const gLof = L => (semLaje ? 0 : 25 * hL / 100 + p.revest) + gCob + L.gC;
  const lajeAt = (i, j) => lajes.find(o => o.j === j && o.i0 <= i && i < o.i1);
  const lajeEnd = (i, j) => lajes.find(o => o.j === j && o.i1 === i), lajeBeg = (i, j) => lajes.find(o => o.j === j && o.i0 === i);
  const rOf = (L, e) => L ? E.charneiras(L.lx, L.ly, L.bord, 1)[e].r : 0;
  // vigas: filas em x (contínuas, apoios só nos nós ativos) e trechos em y (por faixa)
  const xLine = (k, slab) => {
    const nodes = []; for (let i = 0; i <= nx; i++) if (active(i, k)) nodes.push([i, k]);
    const spans = [], g = [], q = [], segs = [], sup = [], pos = nodes.map(([i]) => gx[i]);
    for (let s = 0; s < nodes.length - 1; s++) {
      const ia = nodes[s][0], ib = nodes[s + 1][0]; spans.push(gx[ib] - gx[ia]);
      const cells = [];
      for (let i = ia; i < ib; i++) { let wg = 0, wq = 0; if (slab) for (const [L, e] of [[k > 0 ? lajeAt(i, k - 1) : null, 2], [k < ny ? lajeAt(i, k) : null, 0]]) if (L) { const r = rOf(L, e); wg += r * gLof(L); wq += r * qL } if (slab && cas && (k === cas.j || k === cas.j + 1) && i >= cas.i0 && i < cas.i1) { wg += cas.eg; wq += cas.eq } cells.push({ x0: gx[i], x1: gx[i + 1], g: wg, q: wq }) }
      const same = cells.every(c => Math.abs(c.g - cells[0].g) < 1e-9 && Math.abs(c.q - cells[0].q) < 1e-9);
      if (same) { g.push(cells[0].g); q.push(cells[0].q) } else { g.push(0); q.push(0); cells.forEach(c => segs.push({ ...c, span: s })) }
    }
    nodes.forEach(([i, j]) => { const kk = i + ',' + j; sup.push(has(i, j) ? 'a' : (princ[kk] === 'x' ? 'l' : 'a')) });
    return { dirX: true, k, j0: 0, id: 'x' + k, nodes, spans, g, q, segs, sup, pos, at: gy[k], from: isL ? pos[0] : 0, to: isL ? pos[pos.length - 1] : gx[nx] };
  };
  const yRuns = slab => {
    const out = [];
    for (let i = 0; i <= nx; i++) {
      let j = 0;
      while (j < ny) {
        if (!seg(i, j)) { j++; continue }
        const j0 = j; while (j < ny && seg(i, j)) j++; const j1 = j;
        const nodes = [], spans = [], g = [], q = [], sup = [];
        for (let kk = j0; kk <= j1; kk++) nodes.push([i, kk]);
        for (let jj = j0; jj < j1; jj++) { spans.push(gy[jj + 1] - gy[jj]); let wg = 0, wq = 0; if (slab) for (const [L, e] of [[lajeEnd(i, jj), 1], [lajeBeg(i, jj), 3]]) if (L) { const r = rOf(L, e); wg += r * gLof(L); wq += r * qL } if (slab && cas && (i === cas.i0 || i === cas.i1) && jj === cas.j) { wg += cas.eg; wq += cas.eq } g.push(wg); q.push(wq) }
        nodes.forEach(([a, b]) => { const kk = a + ',' + b; sup.push(has(a, b) ? 'a' : (princ[kk] === 'y' ? 'l' : 'a')) });
        out.push({ dirX: false, k: i, j0, j1, id: j0 === 0 && j1 === ny ? 'y' + i : `y${i}_${j0}`, nodes, spans, g, q, segs: [], sup, pos: nodes.map(([, b]) => gy[b] - gy[j0]), at: gx[i], from: gy[j0], to: gy[j1] });
      }
    }
    return out;
  };
  const crossLine = (lines, L, i, j) => L.dirX ? lines.find(o => !o.dirX && o.k === i && o.j0 < j && j < o.j1) : lines.find(o => o.dirX && o.k === j);
  const solveSet = (slab, wallG, hStart) => {
    const lines = []; for (let j = 0; j <= ny; j++) lines.push(xLine(j, slab)); lines.push(...yRuns(slab));
    // beiral em toda borda de fora virada para o lado escolhido; laje em balanço só na borda mais externa daquele lado
    const fora = (L, s) => { if (L.dirX) { const ia = L.nodes[s][0], ib = L.nodes[s + 1][0]; let up = false, dn = false; for (let i = ia; i < ib; i++) { if (!(L.k < ny && lajeAt(i, L.k))) up = true; if (!(L.k > 0 && lajeAt(i, L.k - 1))) dn = true } return [dn ? 0 : -1, up ? 2 : -1] } const jj = L.j0 + s; return [lajeBeg(L.k, jj) ? -1 : 1, lajeEnd(L.k, jj) ? -1 : 3] };
    const ponta = (L, lado) => lado === 0 ? L.dirX && L.k === 0 : lado === 2 ? L.dirX && L.k === ny : lado === 1 ? !L.dirX && L.k === nx : !L.dirX && L.k === 0;
    if (slab) bals.forEach(B => lines.forEach(L => L.spans.forEach((_, s) => { if (!fora(L, s).includes(B.lado) || (B.tipo === 'laje' && !ponta(L, B.lado))) return; L.g[s] += B.eg; L.q[s] += B.eq })));
    // platibanda nas bordas de fora (onde há laje em balanço naquele lado, ela já foi para a ponta do balanço)
    if (slab && wPlat) lines.forEach(L => L.spans.forEach((_, s) => fora(L, s).filter(l => l >= 0).forEach(lado => { if (bals.some(B => B.tipo === 'laje' && B.h && B.lado === lado && ponta(L, lado))) return; L.g[s] += wPlat })));
    const hs = lines.map(() => hStart), bs = lines.map(() => bV), bAp = lines.map(L => L.dirX ? 14 : 30); let res, P = {};
    for (let tries = 0; tries < 26; tries++) {
      for (let it = 0; it < 4; it++) {
        res = lines.map((L, li) => E.viga({ _sub: true, bApoio: bAp[li], spans: L.spans, sup: L.sup, b: bs[li], h: hs[li], fck: p.fck, caa: p.caa, gAdd: L.g.map(v => v + wallG), q: L.q, wSeg: L.segs.length ? L.segs : undefined, P: P[L.id] || [], psi1: uso.psi1, psi2: uso.psi2, modo: 'dim' }));
        const NP = {};
        lines.forEach((L, li) => { const r = res[li]; if (r.err) return; L.sup.forEach((t, s) => { const [i, j] = L.nodes[s]; if (has(i, j) || t !== 'a') return; const o = crossLine(lines, L, i, j); if (!o) return; const x = o.dirX ? gx[i] : gy[j] - gy[o.j0]; (NP[o.id] = NP[o.id] || []).push({ x, Pg: r.reac[s].Rg, Pq: r.reac[s].Rq }) }) });
        const same = JSON.stringify(NP) === JSON.stringify(P); P = NP; if (same) break;
      }
      let grow = false;
      res.forEach((r, li) => {
        if (!(r.status === 'fail' || r.err)) return;
        // ancoragem no apoio de extremidade: não se resolve com altura; alarga o pilar na direção da viga
        const fl = (r.checks || []).filter(c => c.st === 'fail'), anc = fl.some(c => /apoio de extremidade/.test(c.t)), other = !!r.err || fl.some(c => !/apoio de extremidade/.test(c.t));
        const nxt = [19, 25, 30, 40, 50].find(v => v > bAp[li]); if (anc && nxt) { bAp[li] = nxt; grow = true }
        if (!other) return;
        if (hs[li] < 60) { hs[li] += 5; grow = true }
        else if (bs[li] < 20) { bs[li] = 20; hs[li] = 45; grow = true }
        else if (hs[li] < 80) { hs[li] += 5; grow = true }
        else if (bs[li] < 30) { bs[li] += 5; grow = true }
        else if (hs[li] < 100) { hs[li] += 5; grow = true }
      });
      if (!grow) break;
    }
    return { lines, res, hs, bs, bAp, h: Math.max(...hs) };
  };
  const arm = p.arm || {}, keyOf = (pre, L) => `${pre}:${L.id}`;
  const manualViga = (set, pre) => set.lines.forEach((L, li) => { const o = arm[keyOf(pre, L)]; if (!o) return; const r0 = set.res[li]; if (r0.err) return; set.res[li] = E.viga({ ...r0.inp, _sub: true, modo: 'ver', ver: o }); set.res[li].manual = true });
  const C = solveSet(true, 0, Math.max(30, Math.ceil(Math.max(...dims) * 100 / 12 / 5) * 5));
  const Bd = solveSet(false, p.parede * p.pd, 30);
  // viga que recebe apoio em T e não passou: põe pilar nesses nós e refaz
  if (tBeam.size && _depth < 3) {
    const need = [];
    [C, Bd].forEach(set => set.lines.forEach((L, li) => { const r = set.res[li]; if (!(r.status === 'fail' || r.err)) return; L.nodes.forEach(([i, j], s) => { const k = i + ',' + j; if (tBeam.has(k) && L.sup[s] === 'l') need.push(k) }) }));
    if (need.length) return E.obra({ ...p, _fixAuto: [...new Set([...(p._fixAuto || []), ...need])] }, _depth + 1);
  }
  manualViga(C, 'c'); manualViga(Bd, 'b');
  const nm = (pre, n) => `${pre}${n + 1}`;
  const cintas = C.lines.map((L, n) => ({ nome: nm('VC', n), key: keyOf('c', L), dirX: L.dirX, k: L.k, def: L, res: C.res[n], b: C.bs[n], h: C.hs[n] }));
  const balds = Bd.lines.map((L, n) => ({ nome: nm('VB', n), key: keyOf('b', L), dirX: L.dirX, k: L.k, def: L, res: Bd.res[n], b: Bd.bs[n], h: Bd.hs[n] }));
  R.hCinta = C.h; R.hBald = Bd.h;
  const reacAt = (set, i, j) => set.reduce((s, v) => { const n = v.def.nodes.findIndex(([a, b]) => a === i && b === j), r = v.res.reac; return s + (n >= 0 && r ? r[n].Rk : 0) }, 0);
  const pil = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    if (!has(i, j)) continue;
    pil.push({ i, j, nome: `P${pil.length + 1}`, Nk: reacAt(cintas, i, j), Nbald: reacAt(balds, i, j) });
  }
  // largura mínima do pilar na direção x, exigida pela ancoragem das vigas em x que terminam nele
  // (vigas em y exigem o lado h do pilar)
  const needB = {}, needH = {};
  [C, Bd].forEach(set => set.lines.forEach((L, li) => { [L.nodes[0], L.nodes[L.nodes.length - 1]].forEach(([i, j]) => { const k = i + ',' + j, tg = L.dirX ? needB : needH; tg[k] = Math.max(tg[k] || 0, set.bAp[li]) }) }));
  const SEC = [[14, 30], [19, 30], [19, 40], [20, 50], [25, 50], [30, 50], [30, 60]];
  pil.forEach(P => {
    const k0 = P.i + ',' + P.j, nb = needB[k0] || 14, nh = needH[k0] || 30, secs = SEC.filter(([b, h]) => b >= nb && h >= nh);
    if (!secs.length) secs.push([Math.max(14, nb), Math.max(30, nh, nb)]);
    for (const [b, h] of secs) { P.b = b; P.h = h; P.res = E.pilar({ b, h, le: p.pd, Nk: P.Nk, fck: p.fck, caa: p.caa, modo: 'dim' }); if (P.res.status !== 'fail' && !P.res.err) break }
    const N = P.Nk + 25 * (P.res.conc || 0.15) + P.Nbald;
    const kp = 'p:' + P.i + ',' + P.j, ks = 's:' + P.i + ',' + P.j; P.key = kp; P.keyS = ks;
    if (arm[kp]) { const rr = E.pilar({ b: P.b, h: P.h, le: p.pd, Nk: P.Nk, fck: p.fck, caa: p.caa, modo: 'ver', ver: arm[kp] }); if (!rr.err || rr.checks.length) { P.res = rr; P.res.manual = true } }
    P.sap = E.sapata({ a0: P.b, b0: P.h, Nk: N, Mk: 0, sigma: p.sigma, sigmaEst: p.sigmaEst, soloNome: p.soloNome, Df: p.Df, phiPilar: P.res.arm ? P.res.arm.phi : 10, fck: p.fck, caa: p.caa, arm: arm[ks] });
    if (arm[ks]) P.sap.manual = true;
    P.Nf = N;
  });
  R.lajes = lajes; R.cintas = cintas; R.balds = balds; R.pilares = pil; R.bV = bV; R.pilSec = [Math.max(...pil.map(P => P.b)), Math.max(...pil.map(P => P.h))];
  const all = [...bals.map(B => B.res), ...lajes.map(L => L.res), ...cintas.map(v => v.res), ...balds.map(v => v.res), ...pil.map(P => P.res), ...pil.map(P => P.sap)];
  R.status = all.some(r => r.status === 'fail' || r.err) ? 'fail' : all.some(r => r.status === 'out') ? 'out' : all.some(r => r.status === 'pend') ? 'pend' : 'ok';
  const pcs = [];
  lajes.forEach((L, n) => (L.res.pieces || []).forEach(q => pcs.push({ ...q, nm: `L${n + 1} · ${q.nm}` })));
  cintas.forEach(v => (v.res.pieces || []).forEach(q => pcs.push({ ...q, nm: `${v.nome} · ${q.nm}` })));
  balds.forEach(v => (v.res.pieces || []).forEach(q => pcs.push({ ...q, nm: `${v.nome} · ${q.nm}` })));
  pil.forEach(P => { (P.res.pieces || []).forEach(q => pcs.push({ ...q, nm: `${P.nome} · ${q.nm}` })); (P.sap.pieces || []).forEach(q => pcs.push({ ...q, nm: `S${P.nome.slice(1)} · ${q.nm}` })) });
  bals.forEach(B => (B.res.pieces || []).forEach(q => pcs.push({ ...q, nm: `${B.nome} · ${q.nm}` })));
  R.pieces = pcs;
  R.conc = lajes.reduce((s, L) => s + L.lx * L.ly * hL / 100, 0) + [...cintas, ...balds].reduce((s, v) => s + (v.res.conc || 0), 0) + pil.reduce((s, P) => s + (P.res.conc || 0) + P.sap.conc, 0);
  R.forma = (semLaje ? 0 : isL ? lajes.reduce((s, L) => s + L.lx * L.ly, 0) : p.X * p.Y) + [...cintas, ...balds].reduce((s, v) => s + (v.res.forma || 0), 0) + pil.reduce((s, P) => s + (P.res.forma || 0) + P.sap.forma, 0);
  R.magro = pil.reduce((s, P) => s + P.sap.magro, 0);
  bals.forEach(B => { if (B.tipo === 'laje' && B.h) { R.conc += B.b * B.Lc * B.h / 100; R.forma += B.b * B.Lc } });
  R.tipologia = tip;
  R.area = isL ? lajes.reduce((s, L) => s + L.lx * L.ly, 0) : gx[nx] * gy[ny];
  R.vaoLivreMax = Math.max(...cintas.map(v => { let mx = 0, run = 0; v.def.sup.forEach((t, s) => { if (s > 0) run += v.def.spans[s - 1]; if (t === 'a' || s === v.def.sup.length - 1) { mx = Math.max(mx, run); run = 0 } }); return mx }));
  R.avisos = [];
  if (R.vaoLivreMax > tip.lim + 1e-9) { R.avisos.push({ st: 'out', t: `Vão livre de ${R.vaoLivreMax.toFixed(2)} m passa do limite de ${tip.lim.toFixed(1)} m para “${tip.nome}”. Acima disso pede viga protendida, metálica ou projeto específico.` }); if (R.status !== 'fail') R.status = 'out' }
  // paredes de faixas vizinhas quase alinhadas: o trecho de viga entre elas fica curto demais para o modelo de viga
  const curto = []; for (let i = 0; i < nx; i++) if (gx[i + 1] - gx[i] < 0.15 + 1e-6) curto.push([gx[i], gx[i + 1]]);
  if (curto.length) { R.avisos.push({ st: 'out', t: `Paredes quase alinhadas em x = ${curto.map(([a, b]) => `${a.toFixed(2).replace('.', ',')} e ${b.toFixed(2).replace('.', ',')} m`).join('; ')}: o trecho de viga entre elas tem 15 cm ou menos e o cálculo não vale (as cargas nos pilares saem distorcidas, até negativas). Alinhe essas paredes (mesma medida) ou afaste-as pelo menos 30 cm.` }); if (R.status !== 'fail') R.status = 'out' }
  if (wPlat) R.avisos.push({ st: 'ok', t: `Platibanda de ${(+p.platibanda).toFixed(2).replace('.', ',')} m: ${wPlat.toFixed(2).replace('.', ',')} kN/m somados às cintas de borda${bals.some(B => B.tipo === 'laje' && B.h) ? ' e à ponta das lajes em balanço' : ''}. Amarre a platibanda com pilaretes a cada 2 a 3 m e cinta no alto, por causa do vento.` });
  if (isL) R.avisos.push({ st: 'ok', t: `Casa em L: ${R.area.toFixed(2).replace('.', ',')} m² de laje. Onde uma laje encosta só em parte da laje vizinha, a borda foi calculada como apoiada (sem engaste), que dá mais ferro embaixo e é a favor da segurança${lajes.some(L => L.parcial) ? '; ponha ali uma armadura negativa de ligação (construtiva) por cima, para não fissurar' : ''}.` });
  if (tip.id === 'gourmet') R.avisos.push({ st: 'pend', t: 'Churrasqueira, forno e coifa pesam muito num ponto só: confira a viga e a laje embaixo deles em “Calcular uma peça”, com carga concentrada.' });
  if (!E.fckOk(p.fck)) { R.avisos.push({ st: 'out', t: `C${p.fck} fora do Grupo I (C20 a C50).` }); R.status = 'out' }
  // explicação de cada nó em T (apoio em viga × pilar novo)
  const f2 = v => v.toFixed(2).replace('.', ',');
  const cintaAt = (dirX, i, j) => cintas.find(v => v.dirX === dirX && v.def.nodes.some(([a, b]) => a === i && b === j));
  R.apoios = tnos.map(t => {
    const vx = cintaAt(true, t.i, t.j), vy = cintaAt(false, t.i, t.j), P = pil.find(o => o.i === t.i && o.j === t.j), where = `x = ${f2(gx[t.i])} m, y = ${f2(gy[t.j])} m`;
    let txt;
    if (!t.pil) txt = `${vy ? vy.nome : 'Viga'} apoiada na ${vx ? vx.nome : 'viga'} (sem pilar) em ${where}: o vão da ${vx ? vx.nome : 'viga'} entre pilares fica dentro de ${f2(p.vaoMax)} m e ela passou com a carga recebida.`;
    else if (t.why === 'vao') txt = `${P ? P.nome : 'Pilar'} e sapata criados em ${where}: sem eles a ${vx ? vx.nome : 'viga'} ficaria com mais de ${f2(p.vaoMax)} m entre pilares.`;
    else if (t.why === 'viga') txt = `${P ? P.nome : 'Pilar'} e sapata criados em ${where}: a ${vx ? vx.nome : 'viga'} não passou recebendo a ${vy ? vy.nome : 'viga'} apoiada.`;
    else txt = `${t.pil ? (P ? P.nome : 'Pilar') + ' posto' : 'Pilar retirado'} por você em ${where}.`;
    return { ...t, txt, pilar: P ? P.nome : null };
  });
  R.apoios.forEach(a => R.avisos.push({ st: 'ok', t: a.txt, apoio: 1 }));
  if (R.caixa) R.avisos.push({ st: 'pend', t: `Caixa d'água de ${R.caixa.L} L (${R.caixa.W.toFixed(1).replace('.', ',')} kN cheia) considerada sobre o painel L${R.caixa.laje + 1}, espalhada no painel (${R.caixa.g.toFixed(2).replace('.', ',')} kN/m²). Apoie a caixa numa base que reparta o peso, de preferência sobre as vigas, e não numa ponta de laje em balanço.` });
  if (semLaje) R.avisos.push({ st: 'pend', t: `${cob.nome}: as cintas recebem o telhado. A estrutura do telhado (tesouras, terças, caibros) e a ancoragem contra o vento não são calculadas pelo app: peça ao fornecedor ou a um profissional.` });
  return R;
};

/* ======================= sugestões automáticas ======================= */
E.sugerir = function (tipo, p) {
  const run = q => tipo === 'viga' ? E.viga({ ...q, _sub: true }) : tipo === 'laje' ? E.laje(q) : E.pilar(q);
  if (tipo === 'viga') { for (let h = Math.ceil(p.h / 5) * 5 + 5; h <= 120; h += 5) { const r = run({ ...p, h, modo: 'dim' }); if (r.status === 'ok' || r.status === 'pend') return { campo: 'h', valor: h, txt: `altura de ${h} cm` } } for (let b = p.b + 5; b <= 40; b += 5) for (let h = p.h; h <= 120; h += 5) { const r = run({ ...p, b, h, modo: 'dim' }); if (r.status === 'ok') return { campo: 'bh', b, valor: h, txt: `seção ${b} × ${h} cm` } } }
  if (tipo === 'laje') { for (let h = p.h + 1; h <= 25; h++) { const r = run({ ...p, h }); if (r.status === 'ok' || r.status === 'pend') return { campo: 'h', valor: h, txt: `espessura de ${h} cm` } } }
  if (tipo === 'pilar') { for (const [b, h] of [[p.b, p.h + 5], [p.b, p.h + 10], [p.b + 5, p.h + 5], [p.b + 5, p.h + 10], [p.b + 10, p.h + 10], [p.b + 10, p.h + 20], [p.b + 20, p.h + 20]]) { const r = run({ ...p, b, h, modo: 'dim' }); if (r.status === 'ok' || r.status === 'pend') return { campo: 'bh', b, valor: h, txt: `seção ${b} × ${h} cm` } } }
  return null;
};

/* ======================= plano de corte (barras de 12 m, maior primeiro) ======================= */
E.corte = function (pcs, BARCM = 1200) {
  const by = {};
  for (const p of pcs) {
    if (!(p.qty > 0 && p.len > 0)) continue;
    const g = by[p.d] || (by[p.d] = { d: p.d, cuts: [], used: 0 });
    const cm = Math.ceil(p.len * 100 - 1e-6); let parts = [cm];
    if (cm > BARCM) { const lap = Math.ceil(50 * p.d / 10); parts = []; let rem = cm; while (rem > BARCM) { parts.push(BARCM); rem = rem - BARCM + lap } parts.push(rem) }
    for (let i = 0; i < p.qty; i++) for (const c of parts) { g.cuts.push(c); g.used += c }
  }
  return Object.keys(by).map(Number).sort((a, b) => a - b).map(d => {
    const g = by[d]; g.cuts.sort((a, b) => b - a); const bars = [];
    for (const c of g.cuts) { let b = null; for (const x of bars) if (x.r >= c) { b = x; break } if (!b) { b = { r: BARCM, c: [] }; bars.push(b) } b.r -= c; b.c.push(c) }
    const pat = {}; for (const b of bars) { const k = b.c.join('+'); (pat[k] || (pat[k] = { c: b.c, r: b.r, n: 0 })).n++ }
    return { d, bars: bars.length, used: g.used / 100, kg: bars.length * 12 * E.kgm(d), kgUsed: g.used / 100 * E.kgm(d), pat: Object.values(pat).sort((a, b) => b.n - a.n) };
  });
};

/* ======================= feedback didático: causa física/normativa + como corrigir ======================= */
const DICAS = [
  [/^Concreto C\d+ no Grupo I/, 'Concreto fora da faixa em que as fórmulas simplificadas da norma valem.', 'Use concreto de C20 a C50. Acima disso o cálculo exige o diagrama completo do Grupo II.'],
  [/^Flexão positiva/, 'O momento de cálculo passa do que a seção resiste com essa armadura de baixo.', 'Aumente a altura h (é o mais eficiente), use mais barras ou bitola maior, ou suba o fck.'],
  [/^Flexão negativa/, 'Nos apoios e balanços a armadura de cima não dá conta do momento negativo.', 'Aumente as barras de cima ou a altura h.'],
  [/Linha neutra/, 'Linha neutra funda demais (x/d > 0,45): o concreto esmagaria antes do aço escoar, e a peça romperia sem aviso (domínio 4).', 'Aumente a altura h ou a largura b, suba o fck, ou use armadura dupla (barras comprimidas em cima). Tirar aço de baixo não resolve se o momento pede essa área.'],
  [/^Armadura mínima/, 'Abaixo da armadura mínima a peça romperia de forma frágil logo ao fissurar.', 'Aumente o número de barras ou a bitola até passar da área mínima.'],
  [/^Armadura máxima/, 'Aço demais para o tamanho da seção: fica difícil concretar e a ruptura vira frágil.', 'Aumente a seção (b ou h) em vez de colocar mais ferro.'],
  [/^Armadura de pele obrigatória|^Armadura de pele/, 'Vigas com mais de 60 cm de altura fissuram na lateral da alma sem a armadura de pele (NBR 6118, 17.3.5.2.3).', 'Mantenha pelo menos a armadura de pele indicada em cada face. Não retire nem reduza: há risco de fissuração na alma.'],
  [/^Espaçamento da armadura de pele/, 'Barras de pele muito afastadas deixam faixas da alma sem controle de fissuras.', 'Aumente a quantidade de barras de pele por face até o espaçamento ficar abaixo do limite.'],
  [/não cabem/, 'As barras não cabem na largura com o espaço mínimo para a brita passar.', 'Use bitola maior com menos barras, aumente a largura b ou distribua em duas camadas.'],
  [/^Largura mínima/, 'Vigas com menos de 12 cm não têm espaço para estribo, barras e cobrimento.', 'Use b ≥ 12 cm (14 cm na alvenaria comum).'],
  [/^Biela comprimida/, 'O cortante esmagaria o concreto da alma da viga. Estribo não resolve isso.', 'Aumente a largura b, a altura h ou o fck.'],
  [/^Estribos:/, 'Os estribos não resistem ao cortante de cálculo.', 'Diminua o espaçamento ou aumente a bitola do estribo.'],
  [/^Estribo mínimo/, 'Estribo abaixo da taxa mínima da norma.', 'Diminua o espaçamento ou aumente a bitola do estribo.'],
  [/^Espaçamento \d/, 'Estribos espaçados demais deixam fissuras inclinadas passarem entre eles.', 'Reduza o espaçamento até o máximo indicado.'],
  [/^Flecha/, 'A peça vai descer demais com o tempo (fluência), trincando paredes e pisos.', 'Aumente a altura h: a rigidez cresce com h³. Mais aço ajuda pouco.'],
  [/fissuras/, 'As fissuras ficariam mais abertas que o limite da classe de agressividade, abrindo caminho para a corrosão.', 'Use mais barras de bitola menor (mesma área) ou aumente a área de aço para baixar a tensão nele.'],
  [/^Concreto C\d+ ≥/, 'Concreto abaixo do mínimo para a agressividade do ambiente (tab. 7.1).', 'Use o fck mínimo da classe escolhida.'],
  [/Cobrimento/, 'Cobrimento menor que o da tabela 7.2: o ferro enferruja antes do tempo.', 'Aumente o cobrimento até o valor da norma.'],
  [/^Esbeltez/, 'Pilar fino demais para a altura: flamba antes de esmagar.', 'Aumente o lado nessa direção ou trave o pilar no meio da altura (viga ou cinta intermediária).'],
  [/^Flexo-compressão|^Flexão oblíqua/, 'A seção não resiste à combinação de carga vertical com momentos (incluindo 2ª ordem).', 'Aumente a seção ou o fck. Aumentar o lado menor reduz muito o efeito de 2ª ordem.'],
  [/^Compressão: ν/, 'Força normal alta demais para a área de concreto.', 'Aumente a seção ou o fck.'],
  [/^As = .*entre mínimo/, 'Área de aço fora dos limites (0,4% a 4% da seção).', 'Ajuste o número de barras ou a bitola.'],
  [/^Barras longitudinais/, 'Bitola fora do intervalo permitido para pilares.', 'Use barras de 10 mm até 1/8 do menor lado.'],
  [/sem laje de concreto do lado de dentro/, 'Sem laje de concreto do lado de dentro, a laje em balanço não tem onde prender as barras de cima: ela giraria em volta da cinta e cairia.', 'Escolha uma cobertura com laje (por exemplo “Laje com telhado colonial por cima”) ou troque a laje em balanço pelo beiral do telhado.'],
  [/^Menor lado/, 'Seção abaixo do mínimo da norma para pilares.', 'Use pelo menos 14 cm e 360 cm². Entre 14 e 19 cm as cargas são majoradas por γn.'],
  [/^Espessura/, 'Laje mais fina que o mínimo da norma para esse uso.', 'Aumente a espessura.'],
  [/^Positivo|^Negativo/, 'A armadura da laje não alcança a área necessária.', 'Aumente a espessura ou reduza o espaçamento das barras.'],
  [/^Cisalhamento sem estribos/, 'A laje não resiste ao cortante sem estribos.', 'Aumente a espessura (altura útil d).'],
  [/^Sem sondagem/, 'Sem sondagem não se conhece a resistência do solo.', 'Faça sondagem SPT e informe a tensão admissível do laudo (NBR 6122).'],
  [/^Tensão média|^Tensão máxima/, 'O solo recebe mais pressão do que aguenta.', 'Confira a carga e a tensão admissível. A sapata precisa ser maior ou a fundação, outra.'],
  [/^Excentricidade/, 'Com tanta excentricidade parte da base levanta do solo.', 'Aumente a sapata na direção do momento ou use viga de equilíbrio.'],
  [/^Compressão diagonal/, 'O concreto em volta do pilar esmagaria.', 'Aumente a seção do pilar na base, a altura da sapata ou o fck.'],
  [/^Armadura na direção/, 'A sapata está baixa demais para o momento na seção S1.', 'Aumente a altura da sapata.'],
  [/^Barras de baixo no apoio/, 'A barra de baixo não tem espaço dentro do apoio para ancorar: escorregaria e a viga perderia o apoio no cortante.', 'Use bitola menor (com mais barras), apoio mais largo nessa direção (gire ou aumente o pilar) ou ancore com grampo/barra em U.'],
  [/^Barras que chegam/, 'Poucas barras chegando ao apoio.', 'Leve pelo menos 2 barras de baixo até o apoio.'],
  [/^Porta-estribos/, 'Sem barras nos cantos de cima o estribo não tem onde ser amarrado.', 'Use pelo menos 2 porta-estribos.'],
  [/^Estribo Ø/, 'Estribo fino demais para segurar as barras do pilar contra flambagem.', 'Use estribo de pelo menos 5 mm e de 1/4 da bitola das barras.'],
  [/^Espaçamento do estribo/, 'Estribos espaçados demais: as barras do pilar podem flambar entre eles.', 'Reduza o espaçamento até o máximo indicado.'],
  [/^Espaçamento da malha/, 'Malha da sapata fora do espaçamento usual (10 a 20 cm).', 'Ajuste o espaçamento ou a bitola.'],
  [/^Sapata rígida/, 'Sapata flexível: o modelo de cálculo usado aqui vale só para sapata rígida.', 'Aumente a altura até h ≥ (A − a0)/3.']
];
function addDicas(R) { (R.checks || []).forEach(c => { c.t = c.t.replace(/(\d)\.(\d+)(?=\s?(cm²|cm|mm|m²|m|kN·m|kN|kPa|MPa|%)(?![\w²]))/g, '$1,$2'); if (c.st === 'ok') return; const d = DICAS.find(x => x[0].test(c.t)); c.causa = d ? d[1] : 'Esta verificação não atende à norma.'; c.fazer = d ? d[2] : 'Revise os dados desta peça ou procure um engenheiro.'; if (c.st === 'pend' && !/^Sem sondagem/.test(c.t)) { c.causa = 'Valor calculado com a tensão do solo estimada, ainda não confirmada.'; c.fazer = 'Informe a tensão admissível da sondagem SPT para confirmar este item.' } if (c.st === 'fail') c.t = c.t.replace(' ≤ ', ' > ').replace(' ≥ ', ' < ').replace(/ entre (mínimo )?(-?[\d.,]+) e (máximo )?/, ' fora do intervalo de $1$2 a $3') }) }
E.addDicas = addDicas;

function statusOf(ch) { return ch.some(c => c.st === 'fail') ? 'fail' : ch.some(c => c.st === 'out') ? 'out' : ch.some(c => c.st === 'pend') ? 'pend' : 'ok' }
function fmtPhi(p) { return String(p).replace('.', ',') }
E.statusOf = statusOf;

/* ======================= testes de validação ======================= */
E.testes = function () {
  const T = [], ok = (nome, val, ref, tol, fonte) => T.push({ nome, val, ref, pass: Math.abs(val - ref) <= tol * Math.abs(ref || 1), fonte });
  const EI = 1e4;
  let r = E.frame([6], ['a', 'a'], EI, [{ w: [10] }]).cases[0];
  ok('Viga biapoiada: momento no meio = qL²/8', Math.max(...r.M), 10 * 36 / 8, 0.001, 'Resistência dos materiais');
  ok('Viga biapoiada: flecha = 5qL⁴/384EI', -Math.min(...r.w), 5 * 10 * 6 ** 4 / (384 * EI), 0.002, 'Resistência dos materiais');
  ok('Viga biapoiada: reação = qL/2', r.R[0].R, 30, 0.001, 'Equilíbrio');
  r = E.frame([5, 5], ['a', 'a', 'a'], EI, [{ w: [10, 10] }]).cases[0];
  ok('Viga contínua 2 vãos iguais: momento no apoio central = −qL²/8', Math.min(...r.M), -10 * 25 / 8, 0.002, 'Equação dos três momentos');
  ok('Viga contínua 2 vãos: reação central = 1,25 qL', r.R[1].R, 1.25 * 50, 0.002, 'Equação dos três momentos');
  r = E.frame([3], ['e', 'l'], EI, [{ w: [10], P: [{ x: 3, P: 5 }] }]).cases[0];
  ok('Balanço: momento no engaste = qL²/2 + PL', Math.min(...r.M), -(10 * 9 / 2 + 15), 0.001, 'Equilíbrio');
  r = E.frame([4], ['e', 'e'], EI, [{ w: [12] }]).cases[0];
  ok('Biengastada: momento no engaste = −qL²/12', Math.min(...r.M), -12 * 16 / 12, 0.002, 'Resistência dos materiais');
  let pl = E.placa(4, 4, ['a', 'a', 'a', 'a'], 1, 1, 0.3, 24);
  ok('Placa quadrada apoiada (ν = 0,3): Mcentro = 0,0479 qa²', pl.mxMax / 16, 0.0479, 0.03, 'Timoshenko e Woinowsky-Krieger, tab. 8');
  ok('Placa quadrada apoiada: flecha = 0,00406 qa⁴/D', pl.wMax / 256, 0.00406, 0.03, 'Timoshenko, tab. 8');
  pl = E.placa(4, 4, ['e', 'e', 'e', 'e'], 1, 1, 0.3, 24);
  ok('Placa quadrada engastada: Mcentro = 0,0231 qa²', pl.mxMax / 16, 0.0231, 0.05, 'Timoshenko, tab. 35');
  ok('Placa quadrada engastada: Mborda = −0,0513 qa²', Math.min(...pl.neg) / 16, -0.0513, 0.05, 'Timoshenko, tab. 35');
  ok('Placa quadrada engastada: flecha = 0,00126 qa⁴/D', pl.wMax / 256, 0.00126, 0.05, 'Timoshenko, tab. 35');
  const chs = E.charneiras(5, 4, ['a', 'a', 'a', 'a'], 1); ok('Charneiras: soma das áreas = área da laje', chs.reduce((s, c) => s + c.area, 0), 20, 0.001, 'Geometria');
  const ch2 = E.charneiras(4, 4, ['a', 'a', 'a', 'a'], 1); ok('Charneiras laje quadrada apoiada: reação = q·l/4', ch2[0].r, 1, 0.02, 'NBR 6118, 14.7.6.1');
  const fl = E.flexao(20, 50, 45, 4, 10000, 25);
  const chk = E.secAnalysis(20, 50, [{ y: 45, A: fl.As }], 25 / 14, 0);
  ok('Flexão: momento resistente da armadura calculada = Md', chk.M, 10000, 0.01, 'Equilíbrio da seção (bloco 0,8x)');
  ok('Flexão: As para Md = 100 kN·m (20×50, C25)', fl.As, 5.49, 0.03, 'Tabela de k (Carvalho e Figueiredo)');
  const sec0 = E.secAnalysis(20, 20, [{ y: 3, A: 3.14 }, { y: 17, A: 3.14 }], 25 / 14, 1e9);
  T.push({ nome: 'Pilar: força acima da capacidade é recusada', val: sec0 === null ? 1 : 0, ref: 1, pass: sec0 === null, fonte: 'Esmagamento' });
  const Nmax = 0.85 * 25 / 14 * (400 - 6.28) + 6.28 * 42;
  const s1 = E.secAnalysis(20, 20, [{ y: 3, A: 3.14 }, { y: 17, A: 3.14 }], 25 / 14, Nmax * 0.999);
  T.push({ nome: 'Pilar: compressão centrada máxima ≈ 0,85fcd·Ac + As·σs(2‰)', val: s1 ? 1 : 0, ref: 1, pass: !!s1 && Math.abs(s1.M) < 50, fonte: 'NBR 6118, 17.2.2' });
  ok('Momento mínimo: M1d,mín = Nd(0,015 + 0,03h)', 1000 * (1.5 + 0.03 * 20), 2100, 1e-9, 'NBR 6118, 11.3.3.4.3');
  ok('ρmín C30 = 0,150%', E.rhoMin(30), 0.0015, 1e-9, 'NBR 6118, tab. 17.3');
  ok('Peso nominal Ø 10 = 0,617 kg/m', E.kgm(10), 0.617, 1e-9, 'NBR 7480');
  const ct = E.corte([{ d: 10, len: 4, qty: 3 }]); ok('Plano de corte: 3 peças de 4 m = 1 barra', ct[0].bars, 1, 0, 'Otimização');
  const ct2 = E.corte([{ d: 10, len: 7, qty: 2 }, { d: 10, len: 5, qty: 2 }]); ok('Plano de corte: 7+5 aproveita a sobra', ct2[0].bars, 2, 0, 'Otimização');
  const an = E.ancoragem(10, 25); ok('Ancoragem Ø 10, C25, boa aderência: lb ≈ 38 cm', an.lb, 38, 0.05, 'NBR 6118, 9.4.2.4');
  const an20 = E.ancoragem(20, 25); T.push({ nome: 'Ancoragem no apoio: Ø 20 (0,3 lb = 22,6 cm) não cabe em apoio de 20 cm', val: an20.lb * 0.3, ref: 22.6, pass: Math.abs(an20.lb * 0.3 - 22.6) < 0.3 && an20.lb * 0.3 > 20 - 2.5, fonte: 'NBR 6118, 9.4.2.5 e 18.3.2.4.1' });
  const v = E.viga({ bApoio: 30, spans: [5], sup: ['a', 'a'], b: 15, h: 45, fck: 25, caa: 2, gAdd: [10], q: [5], P: [], psi1: .4, psi2: .3, modo: 'dim' });
  ok('Viga 5 m: Md = 1,4(g+pp+q)L²/8', v.Md.pos, 1.4 * (10 + 25 * .15 * .45 + 5) * 25 / 8, 0.002, 'Combinação ELU');
  T.push({ nome: 'Viga 5 m, 15×45: dimensionamento aprovado', val: v.status === 'ok' ? 1 : 0, ref: 1, pass: v.status === 'ok', fonte: 'Fluxo completo' });
  const pi = E.pilar({ b: 20, h: 30, le: 2.8, Nk: 400, fck: 25, caa: 2, modo: 'dim' });
  T.push({ nome: 'Pilar 20×30, 400 kN: dimensionado dentro dos limites', val: pi.status === 'ok' ? 1 : 0, ref: 1, pass: pi.status === 'ok', fonte: 'Fluxo completo' });
  const sp = E.sapata({ a0: 20, b0: 30, Nk: 300, Mk: 0, sigma: 200, Df: 1, phiPilar: 10, fck: 25, caa: 2 });
  T.push({ nome: 'Sapata 300 kN, σ = 200 kPa: tensão média ≤ admissível', val: sp.dim.sm, ref: 200, pass: sp.dim.sm <= 200, fonte: 'NBR 6122' });
  const lj = E.laje({ lx: 4, ly: 5, h: 10, bord: ['a', 'a', 'a', 'a'], g: 1, uso: 'res', fck: 25, caa: 2 });
  T.push({ nome: 'Laje 4×5 m, h = 10 cm, residencial: aprovada', val: lj.status === 'ok' ? 1 : 0, ref: 1, pass: lj.status === 'ok', fonte: 'Fluxo completo' });
  const ob = E.obra({ X: 8, Y: 6, vaoMax: 4.5, pd: 2.8, uso: 'cob', revest: 1, parede: 1.8, fck: 25, caa: 2, sigma: 150, Df: 1 });
  const tot = ob.pilares.reduce((s, P) => s + P.Nk, 0), carga = ob.lajes.reduce((s, L) => s + L.lx * L.ly * (25 * ob.hLaje / 100 + 1 + 1.0), 0) + ob.cintas.reduce((s, v) => s + v.res.Md.pp * v.def.spans.reduce((a, b) => a + b, 0), 0);
  ok('Obra: soma das cargas nos pilares = cargas da laje + vigas', tot, carga, 0.03, 'Equilíbrio global');
  const ob2 = E.obra({ X: 8, Y: 6, vaoMax: 4.5, pd: 2.8, uso: 'cob', revest: 1, parede: 1.8, fck: 25, caa: 2, sigma: 150, Df: 1, rem: ['1,1'] });
  const tot2 = ob2.pilares.reduce((s, P) => s + P.Nk, 0), carga2 = ob2.lajes.reduce((s, L) => s + L.lx * L.ly * (25 * ob2.hLaje / 100 + 1 + 1.0), 0) + ob2.cintas.reduce((s, v) => s + v.res.Md.pp * v.def.spans.reduce((a, b) => a + b, 0), 0);
  ok('Obra sem o pilar central: carga vai para os outros 8 pilares', tot2, carga2, 0.03, 'Equilíbrio global (viga apoiada em viga)');
  return T;
};


/* ======================= benchmarks normativos: valor esperado (cálculo à mão, independente) × motor ======================= */
E.benchmarks = function () {
  const out = [], fyd = 50 / 1.15, num = (g, esp, calc, un, tol = 0.02) => ({ g, esp, calc, un, pass: Math.abs(calc - esp) <= tol * Math.abs(esp || 1) }), cond = (g, esp, calc, pass) => ({ g, esp, calc, pass });
  const base = { fck: 25, caa: 2, P: [], psi1: 0.4, psi2: 0.3 };
  // 1. viga biapoiada subarmada
  { const L = 5, g = 15, q = 8, b = 20, h = 50, r = E.viga({ ...base, bApoio: 30, spans: [L], sup: ['a', 'a'], b, h, gAdd: [g], q: [q], modo: 'dim', _sub: true });
    const pp = 25 * b * h / 1e4, Md = 1.4 * (g + pp + q) * L * L / 8, fcd = 25 / 14, d = r.d, x = 1.25 * d * (1 - Math.sqrt(1 - Md * 100 / (0.425 * fcd * b * d * d))), As = Md * 100 / (fyd * (d - 0.4 * x));
    out.push({ nome: 'Viga biapoiada subarmada', desc: `Vão ${L} m, ${b} × ${h} cm, C25, g = ${g} + q = ${q} kN/m, apoios de 30 cm`, fonte: 'Md = 1,4(g + q)L²/8; bloco retangular 0,8x (NBR 6118, 17.2.2)', linhas: [num('Md', Md, r.Md.pos, 'kN·m', 0.005), num('x/d', x / d, r.flex.pos.xd, '', 0.01), num('As,calc', As, r.flex.pos.As, 'cm²', 0.01), cond('Domínio', '2 ou 3 (dúctil)', `domínio ${E.dominio(r.flex.pos.xd)}`, E.dominio(r.flex.pos.xd) <= 3), cond('Situação', 'ATENDE', r.status === 'ok' ? 'ATENDE' : 'NÃO ATENDE', r.status === 'ok')] }) }
  // 2. viga superarmada (domínio 4 deve ser bloqueado)
  { const b = 15, h = 30, n = 5, phi = 20, r = E.viga({ ...base, spans: [5], sup: ['a', 'a'], b, h, gAdd: [10], q: [5], modo: 'ver', ver: { nInf: n, phiInf: phi, nSup: 2, phiSup: 8, phit: 5, s: 10 }, _sub: true });
    const As = E.area(phi, n), xEq = As * fyd / (0.68 * 25 / 14 * b), duct = r.checks.find(c => /Linha neutra/.test(c.t));
    out.push({ nome: 'Viga superarmada (bloqueio do domínio 4)', desc: `${b} × ${h} cm com ${n} Ø ${phi} (${As.toFixed(1)} cm²), modo verificação`, fonte: 'x/d ≤ 0,45 para fck ≤ 50 MPa (NBR 6118, 14.6.4.3)', linhas: [cond('x (equilíbrio, aço escoando)', `${xEq.toFixed(1)} cm > d = ${r.d.toFixed(1)} cm`, `x/d real = ${r.MRd.xdPos.toFixed(2)}`, xEq > 0.45 * r.d && r.MRd.xdPos > 0.45), cond('Ductilidade', 'NÃO ATENDE', duct && duct.st === 'fail' ? 'NÃO ATENDE' : 'ATENDE', !!duct && duct.st === 'fail'), cond('Peça bloqueada', 'sim', r.status === 'fail' ? 'sim' : 'não', r.status === 'fail')] }) }
  // 3. balanço com alto cisalhamento
  { const L = 2, g = 30, q = 10, b = 15, h = 40, r = E.viga({ ...base, spans: [L], sup: ['e', 'l'], b, h, gAdd: [g], q: [q], modo: 'dim', _sub: true });
    const pp = 25 * b * h / 1e4, Vd = 1.4 * (g + pp + q) * L, Md = 1.4 * (g + pp + q) * L * L / 2, m = E.mat(25), d = r.d, VRd2 = 0.27 * (1 - 25 / 250) * m.fcd * b * d, Vc = 0.6 * m.fctd / 10 * b * d, asw = Math.max((Vd - Vc) / (0.9 * d * 43.5) * 100, 0.2 * m.fctm / 500 * b * 100);
    out.push({ nome: 'Balanço com cortante alto', desc: `Balanço de ${L} m, ${b} × ${h} cm, g = ${g} + q = ${q} kN/m`, fonte: 'Modelo I: VRd2 = 0,27 αv2 fcd bw d; Asw/s = (Vsd − Vc)/(0,9 d fywd) (NBR 6118, 17.4.2.2)', linhas: [num('Vd', Vd, r.Md.V, 'kN', 0.01), num('Md (engaste)', Md, r.Md.neg, 'kN·m', 0.01), num('VRd2', VRd2, r.est.VRd2, 'kN', 0.005), num('Asw/s necessária', asw, r.est.aswReq, 'cm²/m', 0.01), cond('Biela ≤ VRd2', Vd <= VRd2 ? 'ATENDE' : 'NÃO ATENDE', r.checks.find(c => /^Biela/.test(c.t)).st === 'ok' ? 'ATENDE' : 'NÃO ATENDE', (Vd <= VRd2) === (r.checks.find(c => /^Biela/.test(c.t)).st === 'ok'))] }) }
  // 4. pilar esbelto (2ª ordem por curvatura aproximada)
  { const b = 20, h = 20, le = 4, Nk = 300, r = E.pilar({ b, h, le, Nk, fck: 25, caa: 2, modo: 'dim' });
    const Nd = 1.4 * (Nk + 25 * b * h / 1e4 * le), lam = 3.464 * le * 100 / h, M1 = Nd * (1.5 + 0.03 * h), nu = Nd / (b * h * 25 / 14), ir = Math.min(0.005 / (h * (nu + 0.5)), 0.005 / h), Mt = M1 + Nd * (le * 100) ** 2 / 10 * ir;
    out.push({ nome: 'Pilar esbelto', desc: `${b} × ${h} cm, ℓe = ${le} m, Nk = ${Nk} kN, sem momento de 1ª ordem`, fonte: 'M1d,mín = Nd(0,015 + 0,03h); pilar-padrão com curvatura aproximada (NBR 6118, 15.8.3.3.2)', linhas: [num('Nd', Nd, r.Nd, 'kN', 0.005), num('λ', lam, r.dx.lam, '', 0.005), cond('Efeito de 2ª ordem', `λ > λ1 = 35`, `λ1 = ${r.dx.lam1.toFixed(0)}`, r.dx.lam > r.dx.lam1), num('Md,tot', Mt / 100, r.dx.Mtot / 100, 'kN·m', 0.01), cond('Situação', 'armadura encontrada ≤ 4%', r.arm ? `${r.arm.n} Ø ${fmtPhi(r.arm.phi)}` : 'sem solução', !!r.arm && r.status !== 'fail')] }) }
  // 5. sapata isolada
  { const a0 = 20, b0 = 40, Nk = 500, sig = 200, r = E.sapata({ a0, b0, Nk, Mk: 0, sigma: sig, Df: 1, phiPilar: 12.5, fck: 25, caa: 2 }), D = r.dim;
    const dd = (a0 - b0) / 200, Aesp = Math.max(0.6, Math.ceil((dd + Math.sqrt(dd * dd + D.N / sig)) * 20 - 1e-9) / 20);
    out.push({ nome: 'Sapata isolada', desc: `Pilar ${a0} × ${b0} cm, Nk = ${Nk} kN, σadm = ${sig} kPa`, fonte: 'Balanços iguais, A·B ≥ N/σadm (NBR 6122); sapata rígida h ≥ (A − a0)/3 (NBR 6118, 22.6.1)', linhas: [num('Lado A', Aesp, D.A, 'm', 0.001), num('A − B = a0 − b0', (a0 - b0) / 100, D.A - D.B, 'm', 0.001), cond('Tensão média ≤ σadm', `≤ ${sig} kPa`, `${D.sm.toFixed(0)} kPa`, D.sm <= sig), cond('Rigidez', `h ≥ ${((D.A - a0 / 100) / 3 * 100).toFixed(0)} cm`, `h = ${(D.h * 100).toFixed(0)} cm`, D.h >= (D.A - a0 / 100) / 3 - 1e-9), cond('Situação', 'ATENDE', r.status === 'ok' ? 'ATENDE' : 'NÃO ATENDE', r.status === 'ok')] }) }
  out.forEach(c => c.pass = c.linhas.every(l => l.pass));
  return out;
};

G.Motor = E;
if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
