/* Testes de regressão da Calculadora Estrutural APEX.
   Uso:  node tests/regressao.js            -> compara com tests/snapshot.json
         node tests/regressao.js --gravar   -> grava um novo snapshot (só com aprovação)
   Compara todos os NÚMEROS e STATUS dos resultados. Campos novos são permitidos;
   campos existentes não podem mudar. Textos de explicação são listados à parte. */
const fs = require('fs'), path = require('path');
const M = require('../engine.js');
const SNAP = path.join(__dirname, 'snapshot.json');
const mat = { fck: 25, caa: 2, c: undefined };
const viga = (o = {}) => { const spans = o.spans || [4], sup = o.sup || ['a', 'a']; return { spans, sup, b: 14, h: 35, ...mat, gAdd: spans.map(() => 6), q: spans.map(() => 2), P: [], psi1: 0.4, psi2: 0.3, modelo: 'I', theta: 45, phiInfSel: undefined, phiPorta: 8, modo: 'dim', ver: { nInf: 3, phiInf: 10, nSup: 2, phiSup: 8, phiPorta: 8, phit: 5, s: 15 }, ...o } };
const pilar = (o = {}) => ({ b: 19, h: 30, H: 2.8, le: 2.8, Nk: 250, Mxa: 0, Mxb: 0, Mya: 0, Myb: 0, ...mat, sel: undefined, modo: 'dim', ver: { n: 4, phi: 10 }, ...o });
const laje = (o = {}) => ({ lx: 4, ly: 5, h: 10, bord: ['a', 'a', 'a', 'a'], g: 1, gExtra: 0, uso: 'res', ...mat, balanco: false, Pponta: 0, ...o });
const sapata = (o = {}) => ({ a0: 19, b0: 30, Nk: 250, Mk: 0, sigma: 200, Df: 1, phiPilar: 10, ...mat, arm: undefined, ...o });
const obra = (o = {}) => ({ tipologia: 'casa', X: 8, Y: 6, vaoMax: 4.5, pd: 2.8, uso: 'cob', revest: 1, parede: 1.8, fck: 25, caa: 2, sigma: 0, Df: 1, ...o });
const CASOS = {
  'viga exemplo (dimensionar)': () => M.viga(viga()),
  'viga exemplo (verificar existente)': () => M.viga(viga({ modo: 'ver' })),
  'viga contínua 3,5 + 4 m com engaste': () => M.viga(viga({ spans: [3.5, 4], sup: ['e', 'a', 'a'] })),
  'viga com balanço 3 + 1,2 m': () => M.viga(viga({ spans: [3, 1.2], sup: ['a', 'a', 'l'] })),
  'viga reprovada 5 m, 14 × 25 (verificar)': () => M.viga(viga({ spans: [5], h: 25, modo: 'ver' })),
  'viga modelo II 30°': () => M.viga(viga({ modelo: 'II', theta: 30 })),
  'pilar exemplo (dimensionar)': () => M.pilar(pilar()),
  'pilar exemplo (verificar existente)': () => M.pilar(pilar({ modo: 'ver' })),
  'pilar em balanço com momento': () => M.pilar(pilar({ le: 5.6, Mxa: 10, Mxb: 10 })),
  'pilar reprovado 14 × 30, 600 kN (verificar)': () => M.pilar(pilar({ b: 14, Nk: 600, modo: 'ver' })),
  'laje exemplo 4 × 5 m': () => M.laje(laje()),
  'laje engastada em dois lados': () => M.laje(laje({ bord: ['e', 'a', 'e', 'a'] })),
  'laje em balanço': () => M.laje(laje({ lx: 1.2, ly: 3, balanco: true, bord: ['l', 'l', 'l', 'e'] })),
  'laje reprovada 5 × 6 m, h = 8': () => M.laje(laje({ lx: 5, ly: 6, h: 8 })),
  'sapata exemplo (σ = 200 kPa)': () => M.sapata(sapata()),
  'sapata sem sondagem': () => M.sapata(sapata({ sigma: 0 })),
  'sapata com momento': () => M.sapata(sapata({ Mk: 20 })),
  'sapata malha manual': () => M.sapata(sapata({ arm: { phiA: 8, sA: 10, phiB: 8, sB: 12.5 } })),
  'obra exemplo 8 × 6 m': () => M.obra(obra()),
  'obra salão 12 × 8 m': () => M.obra(obra({ tipologia: 'salao', X: 12, Y: 8, vaoMax: 6, uso: 'salao' })),
  'obra com vãos diferentes e pilar retirado': () => M.obra(obra({ gx: [0, 5.15, 8], gy: [0, 3.4, 6.4], Y: 6.4, rem: ['1,1'] })),
  'obra com armadura manual': () => M.obra(obra({ arm: { 'c:x0': { nInf: 2, phiInf: 6.3, nSup: 2, phiSup: 8, phiPorta: 8, phit: 5, s: 24 } } })),
  'obra salão 10 × 8 m (ancoragem nos pilares)': () => M.obra(obra({ tipologia: 'salao', X: 10, Y: 8, vaoMax: 6, uso: 'salao' })),
  'obra casa sem o pilar central': () => M.obra(obra({ rem: ['1,1'] })),
  'obra com sondagem (σ = 150)': () => M.obra(obra({ sigma: 150 })),
  'obra com paredes por faixa (lado assimétrico)': () => M.obra(obra({ Y: 7, bx: [[0, 3.2, 5.6, 8], [0, 4.2, 8]], uso: 'res' })),
  'obra telhado colonial sem laje': () => M.obra(obra({ uso: 'cob', cob: 'col' })),
  "obra laje impermeabilizada + caixa d'água 1000 L": () => M.obra(obra({ uso: 'cob', cob: 'imp', caixa: { L: 1000 } })),
  'laje com bitola escolhida (Ø 8)': () => M.laje({ lx: 4, ly: 5, h: 10, bord: ['a', 'a', 'a', 'a'], g: 1, gExtra: 0, uso: 'res', fck: 25, caa: 2, phiSel: 8 }),
  'armaduras prontas da laje 4 × 5': () => M.lajeOpcoes({ lx: 4, ly: 5, h: 10, bord: ['a', 'e', 'a', 'a'], g: 1, gExtra: 0, uso: 'res', fck: 25, caa: 2 }),
  'armaduras prontas da sapata': () => M.sapataOpcoes({ a0: 19, b0: 30, Nk: 250, Mk: 0, sigma: 150, Df: 1, phiPilar: 10, fck: 25, caa: 2 }),
  'obra por cômodos com beiral colonial nas laterais': () => M.obra(obra({ Y: 6, cob: 'col', bx: [[0, 5, 8], [0, 3, 4.8, 8]], balancos: [{ lado: 1, b: 0.6, tipo: 'beiral' }, { lado: 3, b: 0.6, tipo: 'beiral' }] })),
  'obra com marquise de 1,20 m na frente': () => M.obra(obra({ balancos: [{ lado: 0, b: 1.2, tipo: 'laje' }] })),
  'obra com varanda de piso e mureta nos fundos': () => M.obra(obra({ uso: 'res', balancos: [{ lado: 2, b: 1.2, tipo: 'laje', ponta: 2 }] })),
  'obra sem laje com laje em balanço (bloqueada)': () => M.obra(obra({ cob: 'fib', balancos: [{ lado: 0, b: 1, tipo: 'laje' }] })),
  'obra em L (fundos mais curta, à esquerda) com beiral': () => M.obra(obra({ X: 7.5, Y: 6.5, cob: 'colL', gx: [0, 3, 4, 4.5, 7.5], gy: [0, 3.5, 6.5], bx: [[0, 4, 7.5], [0, 3, 4.5]], balancos: [0, 1, 2, 3].map(l => ({ lado: l, b: 0.5, tipo: 'beiral' })) })),
  'obra em L (fundos à direita) com varanda': () => M.obra(obra({ X: 7.5, Y: 6.5, uso: 'res', gx: [0, 3, 4, 6, 7.5], gy: [0, 3.5, 6.5], bx: [[0, 4, 7.5], [3, 6, 7.5]], balancos: [{ lado: 2, b: 1.2, tipo: 'laje', ponta: 1 }] })),
  'sapata sem sondagem, solo mole (50 kPa estimado)': () => M.sapata(sapata({ sigma: 0, sigmaEst: 50, soloNome: 'Mole' })),
  'sapata sem sondagem, solo firme (150 kPa estimado)': () => M.sapata(sapata({ sigma: 0, sigmaEst: 150, soloNome: 'Firme' })),
  'testes internos do motor': () => M.testes(),
  'benchmarks normativos': () => M.benchmarks()
};
const TXT = new Set(['causa', 'fazer', 'txt', 'motivo', 'desc', 'fonte', 'nome', 't', 'memo']);
function norm(v, k) {
  if (typeof v === 'function' || v === undefined) return undefined;
  if (typeof v === 'number') return Number.isFinite(v) ? +v.toPrecision(10) : String(v);
  if (Array.isArray(v)) return v.map(x => norm(x));
  if (v && typeof v === 'object') { const o = {}; for (const kk of Object.keys(v)) { if (kk === 'inp' || kk === 'sug') continue; const n = norm(v[kk], kk); if (n !== undefined) o[kk] = n } return o }
  return v;
}
const dif = [], txt = [];
function cmp(a, b, p) {
  if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object') return dif.push(`${p}: era objeto, agora ${JSON.stringify(b)}`);
    if (Array.isArray(a) && a.length !== b.length) return dif.push(`${p}: tamanho ${a.length} → ${b.length}`);
    for (const k of Object.keys(a)) cmp(a[k], b[k], p + '.' + k);
    return;
  }
  const key = p.split('.').pop();
  if (typeof a === 'number') { if (typeof b !== 'number' || Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a))) dif.push(`${p}: ${a} → ${b}`); return }
  if (a !== b) { if (TXT.has(key) || /\.memo\./.test(p)) txt.push(`${p}: "${a}" → "${b}"`); else dif.push(`${p}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`) }
}
const now = {}; for (const [k, f] of Object.entries(CASOS)) now[k] = norm(f());
if (process.argv.includes('--gravar')) { fs.writeFileSync(SNAP, JSON.stringify({ gravado: new Date().toISOString(), motor: M.VERSION, casos: now }, null, 1)); console.log(`Snapshot gravado: ${Object.keys(now).length} casos (motor ${M.VERSION}).`); process.exit(0) }
const snap = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
let ok = 0;
for (const k of Object.keys(snap.casos)) { const n0 = dif.length; if (!(k in now)) dif.push(`${k}: caso sumiu`); else cmp(snap.casos[k], now[k], k); if (dif.length === n0) ok++; else console.log('✕', k) }
const st = c => now[c] && now[c].status ? now[c].status : '';
console.log(`Regressão: ${ok}/${Object.keys(snap.casos).length} casos idênticos ao snapshot de ${snap.gravado} (motor ${snap.motor}).`);
Object.keys(snap.casos).forEach(k => console.log(`  ✓ ${k}${st(k) ? ' — ' + st(k) : ''}`));
if (txt.length) { console.log(`\nTextos de explicação alterados (não são números): ${txt.length}`); txt.slice(0, 40).forEach(x => console.log('  · ' + x)) }
if (dif.length) { console.log(`\nDIFERENÇAS NUMÉRICAS OU DE STATUS: ${dif.length}`); dif.slice(0, 60).forEach(x => console.log('  ✕ ' + x)); process.exit(1) }
