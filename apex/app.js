/* Interface — Calculadora Estrutural APEX */
(() => {
'use strict';
const M = window.Motor, $ = id => document.getElementById(id);
const fmt = (n, d = 2) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const fmtF = (n, d = 2) => Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: d });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { if (typeof v === 'number') return v; const s = String(v ?? '').trim().replace(/\s/g, '').replace(',', '.'); return s === '' ? NaN : Number(s) };
const phiTxt = p => fmt(p, 1) + ' mm' + (M.POL[p] ? ` (${M.POL[p]})` : '');
const ST = { ok: ['✓', 'Aprovado', 'Passou em todas as verificações executadas'], fail: ['✕', 'Reprovado', 'Alguma verificação não passou'], pend: ['!', 'Verificação pendente', 'Falta um dado (por exemplo, a sondagem do solo)'], out: ['–', 'Fora do escopo', 'Este caso exige um método que o app não executa'] };

/* ---------- ícones ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  obra: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>',
  peca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v8M10 8v8M14 8v8M18 8v8"/></svg>',
  lista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1.5"/><circle cx="4" cy="12" r="1.5"/><circle cx="4" cy="18" r="1.5"/></svg>',
  mais: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19V5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2zM4 19a2 2 0 0 1 2-2h12"/></svg>',
  viga: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="11" width="28" height="10" rx="1"/><path d="M6 11v10M11 11v10M16 11v10M21 11v10M26 11v10"/></svg>',
  pilar: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="11" y="2" width="10" height="28" rx="1"/><path d="M11 8h10M11 14h10M11 20h10M11 26h10"/></svg>',
  laje: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12l13-6 13 6-13 6z"/><path d="M3 12v4l13 6 13-6v-4"/></svg>',
  sapata: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="13" y="3" width="6" height="15"/><path d="M3 24l6-6h14l6 6v4H3z"/></svg>'
};

/* ---------- estado ---------- */
const DEF = {
  viga: { nome: 'Viga V1', modo: 'dim', cis: 'I', opInf: '', opSup: '', opPele: '', peleN: '', pelePhi: 8, phiPorta: 8, vaos: '4', supE: 'a', supD: 'a', b: 14, h: 35, g: 6, par: 0, q: 2, p1x: '', p1g: '', p1q: '', nInf: 3, phiInf: 10, nSup: 2, phiSup: 8, phit: 5, s: 15, fck: '', caa: '', c: '' },
  pilar: { nome: 'Pilar P1', modo: 'dim', opPil: '', phitP: '', sP: '', b: 19, h: 30, L: 2.8, vinc: 'bi', Nk: 250, Mxa: '', Mxb: '', Mya: '', Myb: '', n: 4, phi: 10, fck: '', caa: '', c: '' },
  laje: { nome: 'Laje L1', tipo: 'apoiada', lx: 4, ly: 5, h: 10, b0: 'a', b1: 'a', b2: 'a', b3: 'a', uso: 'res', g: 1.0, gExtra: 0, Pponta: 0, fck: '', caa: '', c: '' },
  sapata: { nome: 'Sapata S1', a0: 19, b0: 30, Nk: 250, Mk: 0, sond: true, sigma: 200, Df: 1.0, phiPilar: 10, fck: '', caa: '', c: '' },
  obra: { nome: 'Minha casa', tipologia: 'casa', X: 8, Y: 6, vaoMax: 4.5, pd: 2.8, uso: 'cob', cob: 'man', caixa: '0', caixaL: '', revest: 1.0, parede: 1.8, sond: false, sigma: 150, Df: 1.0, beiral: '0', beiralLados: 'all', balLado: '', balB: '1,2', balPonta: '0', platibanda: '0', casinha: false, casH: '1,5', casL: '', casTel: 'fib' }
};
let S;
try { S = JSON.parse(localStorage.getItem('apex7') || 'null') } catch (e) { S = null }
S = S || {};
S.view = S.view || 'inicio'; S.peca = S.peca || 'viga'; S.tab = S.tab || 'resumo';
S.f = S.f || {}; for (const k in DEF) S.f[k] = Object.assign({}, DEF[k], S.f[k] || {});
S.cfg = Object.assign({ fck: 25, caa: 2, resp: '', crea: '' }, S.cfg || {});
S.prec = Object.assign({ aco: '', conc: '', forma: '', arame: '', moArm: '', moConc: '', moForma: '', magro: '' }, S.prec || {});
S.salvos = S.salvos || [];
S.marg = S.marg ?? 5;
const save = () => { try { localStorage.setItem('apex7', JSON.stringify({ view: S.view, peca: S.peca, tab: S.tab, f: S.f, cfg: S.cfg, prec: S.prec, salvos: S.salvos, marg: S.marg, obraNome: S.obraNome, termos: S.termos })) } catch (e) { } };
let toastT; const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400) };

/* ---------- campos ---------- */
const N = (id, l, u, h, o = {}) => ({ id, l, u, h, t: 'n', ...o }), SL = (id, l, opts, h, o = {}) => ({ id, l, opts, h, t: 's', ...o }), T = (id, l, h, o = {}) => ({ id, l, h, t: 't', ...o }), CK = (id, l, o = {}) => ({ id, l, t: 'c', ...o }), GR = (g, adv) => ({ g, adv });
const PHIS = [[5, '5 mm'], [6.3, '6,3 mm (1/4")'], [8, '8 mm (5/16")'], [10, '10 mm (3/8")'], [12.5, '12,5 mm (1/2")'], [16, '16 mm (5/8")'], [20, '20 mm (3/4")'], [25, '25 mm (1")']];
const SUP = [['a', 'Apoio (pilar ou parede)'], ['e', 'Engaste (preso, contínuo)'], ['l', 'Livre (balanço)']];
const FCK = [['', 'Padrão das configurações'], [20, 'C20 (20 MPa)'], [25, 'C25 (25 MPa)'], [30, 'C30 (30 MPa)'], [35, 'C35 (35 MPa)'], [40, 'C40 (40 MPa)'], [45, 'C45 (45 MPa)'], [50, 'C50 (50 MPa)']];
const CAAo = [['', 'Padrão das configurações'], ...Object.entries(M.CAA).map(([k, v]) => [k, v.nome])];
const MAT = [GR('Concreto e ambiente', 1), SL('fck', 'Resistência do concreto (fck)', FCK, 'Está na nota fiscal do concreto usinado. Na obra comum, C25.'), SL('caa', 'Agressividade do ambiente', CAAo, 'Define o cobrimento e o concreto mínimo (NBR 6118, tab. 6.1).'), N('c', 'Cobrimento', 'cm', 'Deixe vazio para usar o da norma.')];
const F = {
  viga: [T('nome', 'Nome da peça', 'Ex.: V1, baldrame da frente'),
    GR('Geometria'), T('vaos', 'Vãos (m)', 'Distância entre apoios. Para viga contínua separe com +, ex.: 4 + 3,5'),
    SL('supE', 'Apoio da esquerda', SUP, ''), SL('supD', 'Apoio da direita', SUP, ''),
    N('b', 'Largura (b)', 'cm', 'Na alvenaria de 14 cm, use 14.'), N('h', 'Altura (h)', 'cm', 'Regra prática: vão/10 a vão/12.'),
    GR('Cargas (características, sem coeficiente)'), N('g', 'Carga permanente extra (g)', 'kN/m', 'Reação de laje, piso, telhado. O peso próprio já entra sozinho.'),
    N('par', 'Parede em cima: altura', 'm', 'Soma o peso da alvenaria (1,8 kN/m² por metro de altura).'), N('q', 'Carga variável (q)', 'kN/m', 'Parte variável da reação da laje: pessoas e móveis.'),
    GR('Carga concentrada (opcional)', 1), N('p1x', 'Posição a partir da esquerda', 'm', 'Ex.: pilar nascendo sobre a viga.'), N('p1g', 'Parte permanente', 'kN', ''), N('p1q', 'Parte variável', 'kN', ''),
    GR('Cortante (estribos)', 1), SL('cis', 'Modelo de cálculo', [['I', 'Modelo I (θ = 45°), o usual'], ['II30', 'Modelo II, θ = 30° (menos estribo)'], ['II38', 'Modelo II, θ = 38°']], 'Os dois são da NBR 6118 (17.4.2). O modelo II com θ menor pede menos estribo e mais armadura longitudinal nos apoios (decalagem maior).'),
    GR('Ferragem existente', 0, 'ver'), N('nInf', 'Barras de baixo', 'un', '', { ver: 1 }), SL('phiInf', 'Bitola de baixo', PHIS, '', { ver: 1 }), N('nSup', 'Barras de cima', 'un', '', { ver: 1 }), SL('phiSup', 'Bitola de cima', PHIS, '', { ver: 1 }), SL('phit', 'Estribo', PHIS.slice(0, 4), '', { ver: 1 }), N('s', 'Espaçamento do estribo', 'cm', '', { ver: 1 }),
    ...MAT],
  pilar: [T('nome', 'Nome da peça', 'Ex.: P1'),
    GR('Geometria'), N('b', 'Lado menor (b)', 'cm', 'Mínimo 19 cm. Entre 14 e 19 cm a norma aumenta as cargas.'), N('h', 'Lado maior (h)', 'cm', ''),
    N('L', 'Altura livre', 'm', 'Do topo da fundação até a viga de cima.'), SL('vinc', 'Como ele está preso', [['bi', 'Viga em cima e embaixo (comum)'], ['bal', 'Solto em cima (poste, balanço)']], 'Define o comprimento de flambagem.'),
    GR('Cargas (características)'), N('Nk', 'Carga vertical (N)', 'kN', 'Soma do que chega das vigas. 1 tonelada ≈ 10 kN.'),
    GR('Momentos, se houver', 1), N('Mxa', 'Momento em x no topo', 'kN·m', 'Em torno do lado b. Deixe vazio se não houver.'), N('Mxb', 'Momento em x na base', 'kN·m', 'Mesmo sinal do topo = curvatura simples.'), N('Mya', 'Momento em y no topo', 'kN·m', ''), N('Myb', 'Momento em y na base', 'kN·m', ''),
    GR('Ferragem existente', 0, 'ver'), N('n', 'Número de barras', 'un', '', { ver: 1 }), SL('phi', 'Bitola', PHIS.slice(3), '', { ver: 1 }),
    ...MAT],
  laje: [T('nome', 'Nome da peça', 'Ex.: L1, laje da sala'),
    GR('Geometria'), SL('tipo', 'Tipo de laje', [['apoiada', 'Apoiada nas bordas (comum)'], ['balanco', 'Em balanço (marquise, sacada)']], ''),
    N('lx', 'Vão em x', 'm', 'Na laje em balanço: quanto ela avança.', {}), N('ly', 'Vão em y', 'm', 'Na laje em balanço: comprimento ao longo da parede.'), N('h', 'Espessura', 'cm', 'Piso: mínimo 8 cm. Cobertura: 7 cm. Balanço: 10 cm.'),
    { t: 'edges' },
    GR('Cargas'), SL('uso', 'Uso do ambiente', M.USOS.map(u => [u.id, `${u.nome} · ${fmt(u.q, 1)} kN/m²`]), 'Carga variável da NBR 6120:2019.'),
    N('g', 'Revestimento e piso', 'kN/m²', 'Contrapiso + piso ≈ 1,0 kN/m².'), N('gExtra', 'Outras permanentes', 'kN/m²', 'Paredes leves sobre a laje, forro, enchimento.'),
    N('Pponta', 'Carga na ponta do balanço', 'kN/m', 'Mureta ou guarda-corpo na borda.', { only: v => v.tipo === 'balanco' }),
    ...MAT],
  sapata: [T('nome', 'Nome da peça', 'Ex.: S1'),
    GR('Pilar que chega na sapata'), N('a0', 'Lado menor do pilar', 'cm', ''), N('b0', 'Lado maior do pilar', 'cm', ''), SL('phiPilar', 'Bitola das barras do pilar', PHIS.slice(3, 7), 'Para conferir a ancoragem na sapata.'),
    GR('Cargas (características)'), N('Nk', 'Carga do pilar (N)', 'kN', '1 tonelada ≈ 10 kN.'), N('Mk', 'Momento na base', 'kN·m', 'Deixe 0 se o pilar não tiver momento.'),
    GR('Solo'), CK('sond', 'Tenho sondagem SPT do terreno'), N('sigma', 'Tensão admissível do solo', 'kPa', 'Vem do laudo de sondagem. 1 kgf/cm² ≈ 100 kPa.', { only: v => v.sond }), SL('solo', 'Como é o terreno?', [['', 'Não sei (estimativa de 100 kPa)'], ['mole', 'Mole: argila mole, areia fofa (50 kPa)'], ['aterro', 'Aterro ou entulho (50 kPa)'], ['medio', 'Médio: argila média, areia meio compacta (100 kPa)'], ['firme', 'Firme: argila dura, areia compacta (150 kPa)']], 'Sem sondagem fica como estimativa e “pendente”. Quem confirma é a sondagem e o engenheiro.', { only: v => !v.sond }), N('Df', 'Profundidade da base', 'm', 'Mínimo 1,5 m junto às divisas (NBR 6122).'),
    ...MAT]
};
const TELHADO = ['colL', 'col', 'fib'];
// tipo de solo sem sondagem: tensão estimada, sempre pendente (valores conservadores, abaixo da antiga tabela de pressões básicas da NBR 6122:1996)
const SOLOS = [['', 'Não sei (estimativa de 100 kPa)', 0], ['mole', 'Mole: argila mole, areia fofa, terreno que afunda o pé (50 kPa)', 50], ['aterro', 'Aterro ou entulho (50 kPa, desça até o terreno natural)', 50], ['medio', 'Médio: argila média, areia meio compacta (100 kPa)', 100], ['firme', 'Firme: argila dura, areia compacta, difícil de cavar (150 kPa)', 150]];
const soloP = v => { if (v.sond) return {}; const s = SOLOS.find(o => o[0] === (v.solo || '')); return s && s[2] ? { sigmaEst: s[2], soloNome: s[1].split(' (')[0] } : {} };
const SOLO_F = [SL('solo', 'Como é o terreno?', SOLOS.map(o => [o[0], o[1]]), 'Sem sondagem o tamanho da sapata é só estimativa e fica “pendente”. Escolha o que você vê ao cavar; quem confirma é a sondagem e o engenheiro.', { only: v => !v.sond })];
const FO = [T('nome', 'Nome da obra', ''), SL('tipologia', 'Tipo de área', M.TIPOLOGIAS.map(t => [t.id, t.nome]), 'Ajusta cargas, paredes, distância entre pilares e o limite de vão livre. Você ainda pode mudar tudo.'), { t: 'tipdesc' }, GR('Medidas da construção'), N('X', 'Comprimento', 'm', 'Medida externa.', { only: v => !(v.com && v.com.on) }), N('Y', 'Largura', 'm', '', { only: v => !(v.com && v.com.on) }), N('vaoMax', 'Distância máxima entre pilares', 'm', 'De 3 a 5 m é o usual em casas.'), N('pd', 'Pé-direito', 'm', 'Do piso até a laje.'),
  GR('Uso e acabamento'), SL('uso', 'A laje vai ser', [['cob', 'Cobertura (só manutenção) · 1,0 kN/m²'], ['res', 'Piso de cômodos (andar em cima) · 1,5'], ['serv', 'Piso de área de serviço · 2,0'], ['esc', 'Piso de escritório · 2,5'], ['gar', 'Piso de garagem · 3,0'], ['loja', 'Piso de loja · 4,0'], ['salao', 'Piso de salão de festas · 5,0']], 'Carga variável da NBR 6120:2019.'), SL('cob', 'Cobertura / telhado', M.COBERTURAS.map(c => [c.id, `${c.nome} · +${String(c.g).replace('.', ',')} kN/m²`]), 'Peso do que fica em cima (telha, madeiramento, impermeabilização), em projeção horizontal. Sem laje: as cintas recebem o telhado.', { only: v => v.uso === 'cob' }), SL('caixa', "Caixa d'água", M.CAIXAS.map(L => [String(L), L ? `${L} litros · ${String(M.caixaPeso(L).toFixed(1)).replace('.', ',')} kN cheia` : 'Não tem caixa sobre a estrutura']), 'Água pesa 10 kN por m³: 1000 L ≈ 1 tonelada.'), N('caixaL', 'A caixa fica sobre o painel', 'nº', 'Número do painel na planta (L1, L2…). Vazio: o do meio da casa.', { only: v => num(v.caixa) > 0 }), N('revest', 'Revestimento da laje', 'kN/m²', 'Contrapiso e piso ou impermeabilização ≈ 1,0.'), N('parede', 'Peso da parede', 'kN/m²', 'Bloco cerâmico de 14 cm rebocado ≈ 1,8.'),
  GR('Beiral e laje em balanço'), N('beiral', 'Beiral do telhado', 'm', 'Quanto o telhado sai para fora da parede. 0 = sem beiral. O usual é de 0,50 a 0,80 m.', { only: v => v.uso === 'cob' && TELHADO.includes(v.cob) }), SL('beiralLados', 'Beiral em quais lados', [['all', 'Nos 4 lados'], ['fb', 'Frente e fundos'], ['lat', 'Só nas laterais'], ['f', 'Só na frente']], '', { only: v => v.uso === 'cob' && TELHADO.includes(v.cob) && num(v.beiral) > 0 }), SL('balLado', 'Laje em balanço (beiral de laje, marquise, varanda)', [['', 'Não tem'], ['all', 'Nos 4 lados (beiral de laje)'], ['fb', 'Frente e fundos'], ['lat', 'Nas duas laterais'], ['0', 'Só na frente'], ['2', 'Só nos fundos'], ['3', 'Só no lado esquerdo'], ['1', 'Só no lado direito']], 'Marquise (laje de cobertura) ou varanda/sacada (laje de piso): a laje sai para fora sem pilar na ponta e fica presa na laje de dentro.'), N('balB', 'Quanto a laje sai para fora', 'm', 'Até 1,50 m é o comum. Acima disso, confira com um engenheiro.', { only: v => !!v.balLado }), SL('balPonta', 'Na beira da varanda', [['0', 'Nada ou guarda-corpo leve'], ['0.5', 'Guarda-corpo metálico ou de vidro · 0,5 kN/m'], ['2', 'Mureta de bloco de 1 m · 2,0 kN/m']], 'Peso que fica na ponta do balanço. O empurrão de 1 kN/m no guarda-corpo já é considerado.', { only: v => !!v.balLado && v.uso !== 'cob' }),
  N('platibanda', 'Platibanda (altura)', 'm', 'Mureta de tijolo em volta da laje, que esconde o telhado embutido. 0 = sem. Se houver beiral de laje, ela fica na ponta dele.', { only: v => v.uso === 'cob' && !TELHADO.includes(v.cob) }),
  GR("Casinha da caixa d'água"), CK('casinha', "Tem casinha da caixa d'água em cima da laje", { only: v => v.uso === 'cob' }), N('casH', 'Altura das paredes da casinha', 'm', 'Da laje até o alto das paredes. O usual é de 1,20 a 2,00 m.', { only: v => v.uso === 'cob' && v.casinha }), N('casL', 'A casinha fica sobre o painel', 'nº', 'Número do painel na planta (L1, L2…). Vazio: o mesmo da caixa d\'água.', { only: v => v.uso === 'cob' && v.casinha }), SL('casTel', 'Cobertura da casinha', [['fib', 'Telhas de fibrocimento'], ['col', 'Telhas cerâmicas']], 'Apoiada nas paredes da casinha.', { only: v => v.uso === 'cob' && v.casinha }),
  GR('Solo'), CK('sond', 'Tenho sondagem SPT do terreno'), N('sigma', 'Tensão admissível do solo', 'kPa', 'Do laudo de sondagem.', { only: v => v.sond }), ...SOLO_F, N('Df', 'Profundidade das sapatas', 'm', ''),
  GR('Concreto e ambiente', 1), SL('fck', 'Resistência do concreto (fck)', FCK, ''), SL('caa', 'Agressividade do ambiente', CAAo, '')];

/* ---------- entrada → motor ---------- */
const matOf = v => ({ fck: +(v.fck || S.cfg.fck), caa: +(v.caa || S.cfg.caa), c: Number.isFinite(num(v.c)) && num(v.c) > 0 ? num(v.c) : undefined });
const parseVaos = s => String(s).split(/[+;]/).map(num).filter(x => x > 0);
function calcPeca(tipo, v) {
  const m = matOf(v), bad = [];
  const need = (ids, min = 0) => ids.forEach(i => { if (!(num(v[i]) > min)) bad.push(i) });
  if (tipo === 'viga') {
    const spans = parseVaos(v.vaos); if (!spans.length) bad.push('vaos'); need(['b', 'h']);
    if (spans.some(x => x < 0.5)) return { bad: ['vaos'], err: 'Vão muito curto: use pelo menos 0,50 m entre apoios. Trechos menores não se comportam como viga.' };
    if (bad.length) return { bad };
    const sup = [v.supE, ...Array(Math.max(0, spans.length - 1)).fill('a'), v.supD];
    if (sup[0] === 'l' && sup[sup.length - 1] === 'l') return { bad: ['supE', 'supD'], err: 'Os dois lados livres não se sustentam.' };
    if (spans.length === 1 && (sup[0] === 'l' || sup[1] === 'l') && !(sup[0] === 'e' || sup[1] === 'e')) return { bad: ['supE', 'supD'], err: 'Balanço de um vão só precisa de engaste do outro lado.' };
    const gpar = (num(v.par) > 0 ? num(v.par) * 1.8 : 0), g = (num(v.g) || 0) + gpar, q = num(v.q) || 0;
    const P = num(v.p1x) >= 0 && (num(v.p1g) > 0 || num(v.p1q) > 0) ? [{ x: num(v.p1x), Pg: num(v.p1g) || 0, Pq: num(v.p1q) || 0 }] : [];
    const p = { spans, sup, b: num(v.b), h: num(v.h), ...m, gAdd: spans.map(() => g), q: spans.map(() => q), P, psi1: 0.4, psi2: 0.3, modelo: v.cis && v.cis !== 'I' ? 'II' : 'I', theta: v.cis === 'II38' ? 38 : v.cis === 'II30' ? 30 : 45, phiInfSel: v.modo === 'dim' && num(v.opInf) > 0 ? num(v.opInf) : undefined, phiSupSel: v.modo === 'dim' && num(v.opSup) > 0 ? num(v.opSup) : undefined, phiPeleSel: v.modo === 'dim' && num(v.opPele) > 0 ? num(v.opPele) : undefined, phiPorta: +v.phiPorta || 8, modo: v.modo, ver: { nInf: num(v.nInf), phiInf: +v.phiInf, nSup: num(v.nSup), phiSup: +v.phiSup, phiPorta: +v.phiPorta || 8, phit: +v.phit, s: num(v.s), peleN: v.peleN === '' || v.peleN === undefined ? undefined : num(v.peleN), pelePhi: +v.pelePhi || 8 } };
    if (v.modo === 'ver') { need(['nInf', 's']); if (bad.length) return { bad } }
    const r = M.viga(p); r.inp = p; if (r.status !== 'ok' && v.modo === 'dim') r.sug = M.sugerir('viga', p); return r;
  }
  if (tipo === 'pilar') {
    need(['b', 'h', 'L', 'Nk']); if (bad.length) return { bad };
    const p = { b: num(v.b), h: num(v.h), H: num(v.L), le: num(v.L) * (v.vinc === 'bal' ? 2 : 1), Nk: num(v.Nk), Mxa: num(v.Mxa) || 0, Mxb: num(v.Mxb) || 0, Mya: num(v.Mya) || 0, Myb: num(v.Myb) || 0, ...m, sel: v.modo === 'dim' && v.opPil ? { n: +v.opPil.split('|')[0], phi: +v.opPil.split('|')[1] } : undefined, modo: v.modo, ver: { n: num(v.n), phi: +v.phi, phit: num(v.phitP) > 0 ? num(v.phitP) : undefined, s: num(v.sP) > 0 ? num(v.sP) : undefined } };
    if (p.b > p.h) { const t = p.b; p.b = p.h; p.h = t }
    const r = M.pilar(p); r.inp = p; if (r.status === 'fail' && v.modo === 'dim') r.sug = M.sugerir('pilar', p); return r;
  }
  if (tipo === 'laje') {
    need(['lx', 'h']); if (v.tipo !== 'balanco' || true) need(['ly']); if (bad.length) return { bad };
    const p = { lx: num(v.lx), ly: num(v.ly), h: num(v.h), bord: [v.b0, v.b1, v.b2, v.b3], g: num(v.g) || 0, gExtra: num(v.gExtra) || 0, uso: v.uso, ...m, balanco: v.tipo === 'balanco', Pponta: num(v.Pponta) || 0 }; if (+v.phiSel > 0) p.phiSel = +v.phiSel;
    const r = M.laje(p); r.inp = p; if (r.status === 'fail') r.sug = M.sugerir('laje', p); return r;
  }
  if (tipo === 'sapata') {
    need(['a0', 'b0', 'Nk']); if (v.sond) need(['sigma']); if (bad.length) return { bad };
    const p = { a0: Math.min(num(v.a0), num(v.b0)), b0: Math.max(num(v.a0), num(v.b0)), Nk: num(v.Nk), Mk: num(v.Mk) || 0, sigma: v.sond ? num(v.sigma) : 0, ...soloP(v), Df: num(v.Df) || 1, phiPilar: +v.phiPilar, ...m, arm: v.arm || undefined };
    const r = M.sapata(p); r.inp = p; return r;
  }
}

/* ---------- formulário ---------- */
function fieldHTML(pre, f, v) {
  if (f.t === 'tipdesc') { const t = M.TIPOLOGIAS.find(x => x.id === v.tipologia) || M.TIPOLOGIAS[0]; return `<p class="f wide tipdesc">${esc(t.desc)} Vão livre até ${fmt(t.lim, 1)} m.</p>` }
  if (f.only && !f.only(v)) return '';
  if (f.ver && v.modo !== 'ver') return '';
  const id = `${pre}-${f.id}`, val = v[f.id] ?? '';
  if (f.t === 'c') return `<label class="chk"><input type="checkbox" id="${id}" data-f="${f.id}"${val ? ' checked' : ''}> ${esc(f.l)}</label>`;
  if (f.t === 'edges') {
    if (v.tipo === 'balanco') return '';
    const btn = (k, pos) => `<button type="button" class="${v[k] === 'e' ? 'e' : ''}" data-edge="${k}" style="grid-column:${pos[0]};grid-row:${pos[1]}" aria-label="Borda ${pos[2]}: ${v[k] === 'e' ? 'engastada' : 'apoiada'}">${v[k] === 'e' ? 'Engastada' : 'Apoiada'}</button>`;
    return `<div class="f wide"><label>Bordas da laje <small style="display:inline">(toque para trocar)</small></label><div class="edges">${btn('b2', [2, 1, 'de cima'])}${btn('b3', [1, 2, 'da esquerda'])}<div class="box">${fmt(num(v.lx) || 0)} × ${fmt(num(v.ly) || 0)} m</div>${btn('b1', [3, 2, 'da direita'])}${btn('b0', [2, 3, 'de baixo'])}</div><small>Engastada: a laje continua para o outro lado (laje vizinha) ou está presa. Apoiada: termina na viga ou parede.</small></div>`;
  }
  const inner = f.t === 's' ? `<select id="${id}" data-f="${f.id}">${f.opts.map(o => `<option value="${o[0]}"${String(o[0]) === String(val) ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`
    : `<input id="${id}" data-f="${f.id}" ${f.t === 'n' ? 'inputmode="decimal" autocomplete="off" enterkeyhint="next"' : 'maxlength="60" enterkeyhint="next"'} value="${esc(f.t === 'n' ? String(val).replace('.', ',') : val)}">${f.u ? `<span>${f.u}</span>` : ''}`;
  return `<div class="f${f.t === 't' || f.t === 's' && f.opts.length > 4 || f.id === 'vaos' ? ' wide' : ''}" id="w-${id}"><label for="${id}">${esc(f.l)}</label><div class="in">${inner}</div>${f.h ? `<small>${esc(f.h)}</small>` : ''}</div>`;
}
function formHTML(pre, fields, v) {
  let h = '', open = 0;
  const close = () => { if (open === 2) h += '</div></details>'; else if (open === 1) h += '</div>'; open = 0 };
  for (const f of fields) {
    if (f.g !== undefined) {
      if (f.adv === 0 && v.modo !== 'ver') { close(); open = -1; continue }
      close();
      if (f.adv) { h += `<details class="adv"><summary>${esc(f.g)}</summary><div class="fields">`; open = 2 }
      else { h += `<div class="grp">${esc(f.g)}</div><div class="fields">`; open = 1 }
      continue;
    }
    if (open === -1 && !f.ver) { h += '<div class="fields">'; open = 1 }
    if (open === 0) { h += '<div class="fields">'; open = 1 }
    if (open === -1) continue;
    h += fieldHTML(pre, f, v);
  }
  close(); return h;
}

/* ---------- desenhos 2D ---------- */
const svgW = 360;
function diag(xs, series, { h = 150, title = '', unit = '', inv = true, marks = [] } = {}) {
  const W = svgW, pad = 34, x0 = 10, x1 = W - 10, X = xs[xs.length - 1] - xs[0] || 1;
  let mn = 0, mx = 0; series.forEach(s => s.y.forEach(v => { mn = Math.min(mn, v); mx = Math.max(mx, v) })); marks.forEach(m => { mn = Math.min(mn, m.y); mx = Math.max(mx, m.y) });
  if (mx - mn < 1e-9) mx = mn + 1;
  const sx = x => x0 + (x - xs[0]) / X * (x1 - x0), sy = y => inv ? pad / 2 + (y - mn) / (mx - mn) * (h - pad) : h - pad / 2 - (y - mn) / (mx - mn) * (h - pad);
  let s = `<line x1="${x0}" x2="${x1}" y1="${sy(0)}" y2="${sy(0)}" stroke="currentColor" stroke-opacity=".5"/>`;
  series.forEach(se => {
    const d = xs.map((x, i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(se.y[i]).toFixed(1)}`).join('');
    s += `<path d="${d}L${sx(xs[xs.length - 1])},${sy(0)}L${sx(xs[0])},${sy(0)}Z" fill="${se.c}" fill-opacity=".18"/><path d="${d}" fill="none" stroke="${se.c}" stroke-width="2"/>`;
    const iM = se.y.reduce((b, v, i) => Math.abs(v) > Math.abs(se.y[b]) ? i : b, 0);
    if (Math.abs(se.y[iM]) > 1e-6) s += `<text x="${Math.min(W - 60, Math.max(4, sx(xs[iM]) - 20))}" y="${sy(se.y[iM]) + (se.y[iM] * (inv ? 1 : -1) > 0 ? 14 : -5)}">${fmt(se.y[iM], 1)} ${unit}</text>`;
    if (se.lab) { const iMin = se.y.reduce((b, v, i) => v < se.y[b] ? i : b, 0); if (se.y[iMin] < -1e-6 && iMin !== iM) s += `<text x="${Math.min(W - 60, Math.max(4, sx(xs[iMin]) - 20))}" y="${sy(se.y[iMin]) + (inv ? -5 : 14)}">${fmt(se.y[iMin], 1)} ${unit}</text>` }
  });
  marks.forEach(m => s += `<line x1="${x0}" x2="${x1}" y1="${sy(m.y)}" y2="${sy(m.y)}" stroke="${m.c}" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${x1 - 4}" y="${sy(m.y) - 4}" text-anchor="end" style="fill:${m.c}">${esc(m.t)}</text>`);
  return `<div class="fig"><h4>${esc(title)}</h4><svg class="dg" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title)}" style="color:var(--ink)">${s}</svg></div>`;
}
function secViga(r) {
  const p = r.inp, b = p.b, h = p.h, c = r.inp.c ?? M.CAA[p.caa].vp, W = 200, H = 220, sc = Math.min(120 / b, 180 / h), w = b * sc, hh = h * sc, x = (W - w) / 2, y = 15;
  const ct = c * sc, rI = Math.max(3, r.inf.phi / 20 * sc), rS = Math.max(2.5, r.sup.phi / 20 * sc);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="var(--conc)" rx="2"/><rect x="${x + ct}" y="${y + ct}" width="${w - 2 * ct}" height="${hh - 2 * ct}" fill="none" stroke="var(--steel)" stroke-width="2.5" rx="4"/>`;
  const tt = (r.est.phit / 10) * sc, row = (n, yy, r0, of) => { const x0 = x + ct + tt + r0, x1 = x + w - ct - tt - r0, k = of || n, pos = i => k > 1 ? x0 + i * (x1 - x0) / (k - 1) : (x0 + x1) / 2; for (let i = 0; i < n; i++) { const j = of ? (n > 1 ? Math.round(i * (k - 1) / (n - 1)) : 0) : i; s += `<circle cx="${pos(j)}" cy="${yy}" r="${r0}" fill="var(--steel)"/>` } };
  const L1 = o => (c + r.est.phit / 10 + o.phi / 20) * sc, L2 = o => (o.phi / 10 + (o.av || 2)) * sc;
  const iN1 = r.inf.n1 ?? Math.min(r.inf.n, r.inf.perLayer || r.inf.n), iN2 = r.inf.n - iN1, sN1 = r.sup.n1 ?? r.sup.n, sN2 = r.sup.n - sN1;
  row(iN1, y + hh - L1(r.inf), rI); if (iN2 > 0) row(iN2, y + hh - L1(r.inf) - L2(r.inf), rI, iN1);
  row(sN1, y + L1(r.sup), rS); if (sN2 > 0) row(sN2, y + L1(r.sup) + L2(r.sup), rS, sN1);
  if (r.ycg) { const yc = y + hh - r.ycg * sc; s += `<line x1="${x - 4}" x2="${x + w + 4}" y1="${yc}" y2="${yc}" stroke="#d92d20" stroke-dasharray="3 2"/><text x="${x + w + 6}" y="${yc + 4}" style="font-size:9px" fill="#d92d20">CG</text>` }
  if (r.pele) { const rp = Math.max(2, r.pele.phi / 20 * sc); for (let i = 1; i <= r.pele.n; i++) { const yy = y + ct + tt + i * (hh - 2 * ct - 2 * tt) / (r.pele.n + 1); s += `<circle cx="${x + ct + tt + rp}" cy="${yy}" r="${rp}" fill="#0ea5a4"/><circle cx="${x + w - ct - tt - rp}" cy="${yy}" r="${rp}" fill="#0ea5a4"/>` } }
  s += `<text x="${W / 2}" y="${y + hh + 18}" text-anchor="middle">${fmt(b)} cm</text><text x="${x - 8}" y="${y + hh / 2}" text-anchor="middle" transform="rotate(-90 ${x - 8} ${y + hh / 2})">${fmt(h)} cm</text>`;
  const lay2 = o => o.n2 ? ` (${o.n1} + ${o.n2})` : '';
  const lab = `<g style="font-size:11px"><text x="${W + 4}" y="36">Em cima: ${r.sup.n} Ø ${fmt(r.sup.phi, 1)}${r.sup.porta ? ' porta-estribo' : lay2(r.sup)}</text><text x="${W + 4}" y="56">Embaixo: ${r.inf.n} Ø ${fmt(r.inf.phi, 1)}${lay2(r.inf)}</text><text x="${W + 4}" y="76">Estribo: Ø ${fmt(r.est.phit, 1)} c/ ${r.est.s} cm</text>${r.pele ? `<text x="${W + 4}" y="96" fill="#0ea5a4">Pele: ${r.pele.n} Ø ${fmt(r.pele.phi, 1)} por face</text>` : ''}${r.d ? `<text x="${W + 4}" y="${r.pele ? 116 : 96}" fill="#d92d20">d = ${fmtF(r.d, 1)} cm · CG a ${fmtF(r.ycg, 1)} cm</text>` : ''}${r.inf.n2 ? `<text x="${W + 4}" y="${r.pele ? 136 : 116}" class="mut" style="font-size:10px">entre camadas ${fmtF(r.inf.av, 1)} cm livres</text>` : ''}</g>`;
  return `<div class="fig"><h4>Seção transversal</h4><svg class="dg" viewBox="0 0 ${svgW} ${H + 20}" role="img" aria-label="Seção da viga">${s}${lab}</svg></div>`;
}
function elevViga(r) {
  const p = r.inp, W = svgW, L = r.fr.Ltot, x0 = 14, x1 = W - 14, sx = x => x0 + x / L * (x1 - x0), y = 30, hh = 46;
  let s = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${hh}" fill="var(--conc)"/>`;
  const nE = Math.min(80, Math.ceil(L * 100 / r.est.s)); for (let i = 0; i <= nE; i++) { const xx = x0 + 3 + i * (x1 - x0 - 6) / nE; s += `<line x1="${xx}" x2="${xx}" y1="${y + 4}" y2="${y + hh - 4}" stroke="var(--steel)" stroke-width="1" opacity=".7"/>` }
  s += `<line x1="${x0 + 3}" x2="${x1 - 3}" y1="${y + hh - 6}" y2="${y + hh - 6}" stroke="var(--steel)" stroke-width="3"/><line x1="${x0 + 3}" x2="${x1 - 3}" y1="${y + 6}" y2="${y + 6}" stroke="var(--steel)" stroke-width="${r.sup.porta ? 1.5 : 3}"/>`;
  r.fr.xs.forEach((x, i) => { const t = p.sup[i], cx = sx(x); if (t === 'a') s += `<path d="M${cx},${y + hh} l-8,12 h16z" fill="var(--mut)"/>`; else if (t === 'e') s += `<rect x="${cx - (i ? 0 : 8)}" y="${y - 8}" width="8" height="${hh + 16}" fill="var(--mut)"/>`; if (i < p.spans.length) s += `<text x="${(sx(x) + sx(r.fr.xs[i + 1])) / 2}" y="${y + hh + 30}" text-anchor="middle">${fmt(p.spans[i])} m</text>` });
  return `<div class="fig"><h4>Vista lateral</h4><svg class="dg" viewBox="0 0 ${W} 120" role="img" aria-label="Vista lateral da viga">${s}</svg></div>`;
}
function estriboSVG(e, phit) {
  const W = svgW, H = 190, sc = Math.min(150 / e.bi, 150 / e.hi), w = e.bi * sc, h = e.hi * sc, x = 60, y = 20;
  const pt = e.ponta * sc;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="var(--steel)" stroke-width="4" rx="5"/>`;
  s += `<path d="M${x + 6},${y + 4} l${pt * .7},${pt * .7} M${x + 4},${y + 6} l${pt * .7},${pt * .7}" stroke="var(--steel)" stroke-width="4" stroke-linecap="round"/>`;
  s += `<text x="${x + w / 2}" y="${y + h + 18}" text-anchor="middle">${fmt(e.bi, 0)} cm</text><text x="${x - 10}" y="${y + h / 2}" text-anchor="middle" transform="rotate(-90 ${x - 10} ${y + h / 2})">${fmt(e.hi, 0)} cm</text>`;
  s += `<text x="${x + w + 20}" y="${y + 20}">Ø ${fmt(phit, 1)} mm</text><text x="${x + w + 20}" y="${y + 42}" class="mut">Ganchos a 135°</text><text x="${x + w + 20}" y="${y + 62}" class="mut">ponta reta ${fmt(e.ponta, 0)} cm</text><text x="${x + w + 20}" y="${y + 86}">Corte cada um com</text><text x="${x + w + 20}" y="${y + 106}" style="font-size:16px;font-weight:700">${fmt(e.L, 0)} cm</text>`;
  return `<div class="fig"><h4>Corte e dobra do estribo</h4><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Estribo">${s}</svg></div>`;
}
function secPilar(r) {
  const p = r.inp, a = r.arm, W = 200, sc = Math.min(150 / p.b, 170 / p.h), w = p.b * sc, h = p.h * sc, x = (W - w) / 2, y = 12, c = (p.c ?? M.CAA[p.caa].vp) * sc;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--conc)" rx="2"/><rect x="${x + c}" y="${y + c}" width="${w - 2 * c}" height="${h - 2 * c}" fill="none" stroke="var(--steel)" stroke-width="2.5" rx="4"/>`;
  a.L.P.forEach(q => s += `<circle cx="${x + q[0] * sc}" cy="${y + h - q[1] * sc}" r="${Math.max(3.5, a.phi / 20 * sc)}" fill="var(--steel)"/>`);
  s += `<text x="${W / 2}" y="${y + h + 18}" text-anchor="middle">${fmt(p.b)} cm (x)</text><text x="${x - 8}" y="${y + h / 2}" text-anchor="middle" transform="rotate(-90 ${x - 8} ${y + h / 2})">${fmt(p.h)} cm (y)</text>`;
  s += `<text x="${W + 4}" y="40">${a.n} Ø ${fmt(a.phi, 1)} mm</text><text x="${W + 4}" y="62">As = ${fmt(a.As, 2)} cm²</text><text x="${W + 4}" y="84">Estribo Ø ${fmt(r.est.phit, 1)} c/ ${r.est.s}</text><text x="${W + 4}" y="106" class="mut">Transpasse ${fmt(r.transp, 0)} cm</text>`;
  return `<div class="fig"><h4>Seção do pilar</h4><svg class="dg" viewBox="0 0 ${svgW} ${h + 40}" role="img" aria-label="Seção do pilar">${s}</svg></div>`;
}
function interacao(r) {
  const W = svgW, H = 240, cp = r.arm.cp, MRx = cp.MRx / 100, MRy = cp.MRy / 100, mx = Math.max(MRx, r.dx.Mtot / 100) * 1.15, my = Math.max(MRy, r.dy.Mtot / 100) * 1.15;
  const x0 = 46, y0 = H - 30, sx = v => x0 + v / mx * (W - x0 - 14), sy = v => y0 - v / my * (y0 - 14);
  let d = ''; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI / 2, u = Math.cos(t) ** (2 / 1.2), v = Math.sin(t) ** (2 / 1.2); d += `${i ? 'L' : 'M'}${sx(u * MRx).toFixed(1)},${sy(v * MRy).toFixed(1)}` }
  let s = `<line x1="${x0}" y1="${y0}" x2="${W - 8}" y2="${y0}" stroke="currentColor" stroke-opacity=".5"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="8" stroke="currentColor" stroke-opacity=".5"/>`;
  s += `<path d="${d}L${sx(0)},${sy(0)}Z" fill="var(--ok)" fill-opacity=".15" stroke="var(--ok)" stroke-width="2"/>`;
  const pts = [[r.dx.Mtot / 100, 0, 'Md,x'], [0, r.dy.Mtot / 100, 'Md,y']]; if (!r.dx.usaMin && !r.dy.usaMin) pts.push([r.dx.Mtot / 100, r.dy.Mtot / 100, 'Md']);
  pts.forEach(q => s += `<circle cx="${sx(q[0])}" cy="${sy(q[1])}" r="6" fill="var(--acc)"/><text x="${sx(q[0]) + 8}" y="${sy(q[1]) - 6}">${q[2]}</text>`);
  s += `<text x="${W - 10}" y="${y0 + 20}" text-anchor="end">Mx (kN·m) · MRd,x = ${fmt(MRx, 1)}</text><text x="${x0 + 6}" y="18">My · MRd,y = ${fmt(MRy, 1)}</text>`;
  return `<div class="fig"><h4>Curva de resistência para Nd = ${fmt(r.Nd, 0)} kN (flexão oblíqua, α = 1,2)</h4><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagrama de interação" style="color:var(--ink)">${s}</svg><p class="muted" style="margin:4px">Os pontos laranja dentro da área verde mostram que o pilar resiste.</p></div>`;
}
function heat(r, comp) {
  const P = r.placa; if (!P || P.bal) return '';
  const qd = r.cargas.qd, G = comp === 'mx' ? P.mx : P.my, ny = G.length, nx = G[0].length;
  let mn = 0, mx = 0; G.forEach(row => row.forEach(v => { mn = Math.min(mn, v * qd); mx = Math.max(mx, v * qd) }));
  const W = svgW, sc = Math.min((W - 20) / r.inp.lx, 220 / r.inp.ly), w = r.inp.lx * sc, h = r.inp.ly * sc, x0 = (W - w) / 2, y0 = 8, cw = w / (nx - 1), chh = h / (ny - 1);
  const col = v => { if (v >= 0) { const t = mx > 0 ? v / mx : 0; return `rgb(${255},${Math.round(240 - 150 * t)},${Math.round(225 - 210 * t)})` } const t = mn < 0 ? v / mn : 0; return `rgb(${Math.round(225 - 190 * t)},${Math.round(236 - 120 * t)},255)` };
  let s = '';
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = G[j][i] * qd; s += `<rect x="${(x0 + (i - 0.5) * cw).toFixed(1)}" y="${(y0 + h - (j + 0.5) * chh).toFixed(1)}" width="${(cw + .6).toFixed(1)}" height="${(chh + .6).toFixed(1)}" fill="${col(v)}"/>` }
  s = `<clipPath id="cp${comp}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#cp${comp})">${s}</g><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="var(--ink)" stroke-width="1"/>`;
  const bord = r.inp.bord, ed = [[x0, y0 + h, x0 + w, y0 + h], [x0 + w, y0, x0 + w, y0 + h], [x0, y0, x0 + w, y0], [x0, y0, x0, y0 + h]];
  ed.forEach((e, k) => { if (bord[k] === 'e') s += `<line x1="${e[0]}" y1="${e[1]}" x2="${e[2]}" y2="${e[3]}" stroke="var(--ink)" stroke-width="5" stroke-dasharray="2 3"/>` });
  s += `<text x="${x0 + w / 2}" y="${y0 + h / 2}" text-anchor="middle" style="font-size:14px;font-weight:700">máx ${fmt(mx, 2)}</text><text x="${x0 + w / 2}" y="${y0 + h / 2 + 18}" text-anchor="middle">mín ${fmt(Math.abs(mn) < 0.005 ? 0 : mn, 2)} kN·m/m</text>`;
  return `<div class="fig"><h4>Momento ${comp === 'mx' ? 'mx (armadura em x)' : 'my (armadura em y)'} de cálculo · laranja positivo, azul negativo</h4><svg class="dg" viewBox="0 0 ${W} ${h + 18}" role="img" aria-label="Mapa de momentos">${s}</svg></div>`;
}
function plantaLaje(r) {
  const p = r.inp, a = r.arm, W = svgW, sc = Math.min((W - 40) / p.lx, 200 / p.ly), w = p.lx * sc, h = p.ly * sc, x0 = (W - w) / 2, y0 = 10;
  let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="var(--conc)"/>`;
  if (!p.balanco) {
    const nx = Math.min(30, Math.round(p.ly * 100 / a.x.s)), nyy = Math.min(30, Math.round(p.lx * 100 / a.y.s));
    for (let i = 0; i <= nx; i++) { const y = y0 + 4 + i * (h - 8) / nx; s += `<line x1="${x0 + 3}" x2="${x0 + w - 3}" y1="${y}" y2="${y}" stroke="var(--steel)" stroke-width="1.4"/>` }
    for (let i = 0; i <= nyy; i++) { const x = x0 + 4 + i * (w - 8) / nyy; s += `<line y1="${y0 + 3}" y2="${y0 + h - 3}" x1="${x}" x2="${x}" stroke="var(--steel)" stroke-width="1.4" opacity=".6"/>` }
    s += `<text x="${x0 + w / 2}" y="${y0 + h + 16}" text-anchor="middle">x: Ø ${fmt(a.x.phi, 1)} c/ ${a.x.s} · y: Ø ${fmt(a.y.phi, 1)} c/ ${a.y.s}</text>`;
  } else s += `<text x="${x0 + w / 2}" y="${y0 + h / 2}" text-anchor="middle">Negativo Ø ${fmt(a.neg[3].phi, 1)} c/ ${a.neg[3].s} cm (em cima)</text>`;
  return `<div class="fig"><h4>Ferragem positiva (vista de cima)</h4><svg class="dg" viewBox="0 0 ${W} ${h + 26}" role="img" aria-label="Planta da ferragem da laje">${s}</svg></div>`;
}
function sapataSVG(r) {
  const d = r.dim, p = r.inp, W = svgW, sc = Math.min(150 / d.A, 150 / d.B), w = d.A * sc, h = d.B * sc, x0 = 14, y0 = 14;
  let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="var(--conc)"/><rect x="${x0 + w / 2 - p.a0 / 200 * sc}" y="${y0 + h / 2 - p.b0 / 200 * sc}" width="${p.a0 / 100 * sc}" height="${p.b0 / 100 * sc}" fill="var(--mut)"/>`;
  for (let i = 0; i < Math.min(r.arm.ax.n, 24); i++) { const y = y0 + 4 + i * (h - 8) / (Math.min(r.arm.ax.n, 24) - 1); s += `<line x1="${x0 + 3}" x2="${x0 + w - 3}" y1="${y}" y2="${y}" stroke="var(--steel)" stroke-width="1.3"/>` }
  for (let i = 0; i < Math.min(r.arm.by.n, 24); i++) { const x = x0 + 4 + i * (w - 8) / (Math.min(r.arm.by.n, 24) - 1); s += `<line y1="${y0 + 3}" y2="${y0 + h - 3}" x1="${x}" x2="${x}" stroke="var(--steel)" stroke-width="1.3" opacity=".6"/>` }
  s += `<text x="${x0 + w / 2}" y="${y0 + h + 16}" text-anchor="middle">${fmt(d.A * 100, 0)} cm</text>`;
  const X = x0 + w + 30, sw = 150 / Math.max(d.A, 1) * d.A, yb = 150, hb = d.h * sc * 0.9, h0 = d.h0 * sc * 0.9, pw = p.a0 / 100 * sc;
  s += `<path d="M${X},${yb} h${sw} v${-h0} L${X + sw / 2 + pw / 2},${yb - hb} v-40 h${-pw} v40 L${X},${yb - h0} z" fill="var(--conc)" stroke="var(--line)"/><rect x="${X - 5}" y="${yb}" width="${sw + 10}" height="6" fill="var(--mut)" opacity=".5"/>`;
  s += `<path d="M${X + 6},${yb - h0 + 4} v${h0 - 10} h${sw - 12} v${-(h0 - 10)}" fill="none" stroke="var(--steel)" stroke-width="2"/>`;
  s += `<text x="${X + sw / 2}" y="${yb + 22}" text-anchor="middle">h = ${fmt(d.h * 100, 0)} cm · h0 = ${fmt(d.h0 * 100, 0)} cm</text><text x="${X + sw / 2}" y="${yb + 38}" text-anchor="middle" class="mut">lastro de concreto magro 5 cm</text>`;
  return `<div class="fig"><h4>Planta e corte</h4><svg class="dg" viewBox="0 0 ${W} ${Math.max(h + 30, 200)}" role="img" aria-label="Sapata">${s}</svg></div>`;
}
/* faixas: cada faixa (entre duas filas em y) tem as suas próprias paredes em x */
const bandsOf = g => g.bx ? g.bx.map(a => a.slice()) : g.gy.slice(1).map(() => g.gx.slice());
const unionX = bx => { const u = []; bx.flat().map(Number).sort((a, b) => a - b).forEach(v => { if (!u.length || v - u[u.length - 1] > 1e-3) u.push(+v.toFixed(3)) }); return u };
const sameBands = bx => bx.every(a => a.length === bx[0].length && a.every((v, i) => Math.abs(v - bx[0][i]) < 1e-3));
const remapX = (keys, gxOld, gxNew) => (keys || []).map(k => { const [i, j] = k.split(',').map(Number), n = gxNew.findIndex(v => Math.abs(v - gxOld[i]) < 1e-3); return n < 0 ? null : n + ',' + j }).filter(Boolean);
const lajeRep = o => { const rk = { fail: 4, out: 3, pend: 2, ok: 1 }; return o.lajes.reduce((a, L) => !a ? L : (rk[L.res.status] || 0) > (rk[a.res.status] || 0) ? L : (rk[L.res.status] || 0) < (rk[a.res.status] || 0) ? a : (L.gC || 0) > (a.gC || 0) ? L : (L.gC || 0) < (a.gC || 0) ? a : L.lx * L.ly > a.lx * a.ly + 1e-9 ? L : a, null) };
function planInner(o, G, hot) {
  const g = o.grid, B0 = bandsOf(g), B = G.bx || B0, nx = g.nx, ny = g.ny, W = svgW, gy = G.gy, X = Math.max(...B.map(A => A[A.length - 1])), Y = gy[ny], ex = [0, 0, 0, 0], emL = !!g.emL;
  (o.balancos || []).forEach(b => { ex[b.lado] = Math.max(ex[b.lado], b.b) });
  const sc = Math.min((W - 70) / (X + ex[1] + ex[3]), 240 / (Y + ex[0] + ex[2])), x0 = 44 + ex[3] * sc, y0 = 36 + ex[2] * sc, yT = 36, w = X * sc, h = Y * sc;
  const px = x => x0 + x * sc, py = y => y0 + h - y * sc, band = !!g.bx || !!G.band;
  const nodeX = (i, k) => { const x = g.gx[i]; for (const j of [k, k - 1]) if (j >= 0 && j < ny) { const a = B0[j].findIndex(v => Math.abs(v - x) < 1e-3); if (a >= 0) return B[j][a] } return x };
  let s = '', n = 0;
  for (let j = 0; j < ny; j++) for (let a = 0; a < B[j].length - 1; a++) { n++; const x = px(B[j][a]), y = py(gy[j + 1]), lw = (B[j][a + 1] - B[j][a]) * sc, lh = (gy[j + 1] - gy[j]) * sc, cx = (o.caixa && o.caixa.laje === n - 1); s += `<rect x="${x}" y="${y}" width="${lw}" height="${lh}" fill="var(--conc)" stroke="var(--card)" stroke-width="2"/>`; const cn = comNome(o, j, a), sb = comSub(o, j, a), fz = cn ? Math.max(7, Math.min(12, (lw - 6) / (cn.length * .62))) : 12;
    if (sb) { const sp = num(sb.p) * sc, yd = y + sp, fz2 = Math.max(7, Math.min(11, (lw - 6) / (sb.n.length * .62))); s += `<line x1="${x + 3}" x2="${x + lw - 3}" y1="${yd}" y2="${yd}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 3"><title>Parede divisória, sem viga</title></line><text x="${x + lw / 2}" y="${y + sp / 2 + 4}" text-anchor="middle" style="font-size:${fz2.toFixed(1)}px;font-weight:600">${esc(sb.n)}</text>`; s += `<text x="${x + lw / 2}" y="${yd + (lh - sp) / 2 + 1}" text-anchor="middle" style="font-size:${fz.toFixed(1)}px;font-weight:600">${esc(cn)}</text><text x="${x + lw / 2}" y="${yd + (lh - sp) / 2 + 14}" text-anchor="middle" class="mut" style="font-size:10px">L${n}${cx ? ' 💧' : ''}</text>` }
    else s += cn ? `<text x="${x + lw / 2}" y="${y + lh / 2 + 1}" text-anchor="middle" style="font-size:${fz.toFixed(1)}px;font-weight:600">${esc(cn)}</text><text x="${x + lw / 2}" y="${y + lh / 2 + 15}" text-anchor="middle" class="mut" style="font-size:10px">L${n}${cx ? ' 💧' : ''}</text>` : `<text x="${x + lw / 2}" y="${y + lh / 2 + 4}" text-anchor="middle" class="mut">L${n}${cx ? ' 💧' : ''}</text>` }
  if (o.casinha) { const L = o.lajes[o.casinha.laje]; if (L) { const xa = px(nodeX(L.i0, L.j)), xb = px(nodeX(L.i1, L.j)), ya = py(gy[L.j + 1]), yb = py(gy[L.j]); s += `<rect x="${xa + 5}" y="${ya + 5}" width="${xb - xa - 10}" height="${yb - ya - 10}" fill="none" stroke="#2f6bff" stroke-width="2.5" stroke-dasharray="8 4" class="pl-hit" data-el="${esc(o.casinha.nome)}"><title>Casinha da caixa d'água: toque para ver</title></rect><text x="${xa + 9}" y="${ya + 17}" style="font-size:9px;fill:#2f6bff">casinha</text>` } }
  (o.balancos || []).forEach(b => (emL && b.seg ? b.seg : [null]).forEach(e => { const d = b.b * sc, R = e ? (b.lado === 0 ? [px(e.a), py(e.at), (e.b - e.a) * sc, d] : b.lado === 2 ? [px(e.a), py(e.at) - d, (e.b - e.a) * sc, d] : b.lado === 1 ? [px(e.at), py(e.b), d, (e.b - e.a) * sc] : [px(e.at) - d, py(e.b), d, (e.b - e.a) * sc]) : b.lado === 0 ? [x0, y0 + h, w, d] : b.lado === 2 ? [x0, y0 - d, w, d] : b.lado === 1 ? [x0 + w, y0, d, h] : [x0 - d, y0, d, h], lj = b.tipo === 'laje', cls = SVC[worstCls(b.res)] || 'var(--mut)';
    s += `<rect x="${R[0]}" y="${R[1]}" width="${R[2]}" height="${R[3]}" fill="${lj ? 'var(--conc)' : 'none'}" fill-opacity=".6" stroke="${lj ? cls : 'var(--mut)'}" stroke-width="${lj ? 2 : 1.2}" stroke-dasharray="${lj ? '6 3' : '2 3'}"/><rect x="${R[0]}" y="${R[1]}" width="${R[2]}" height="${R[3]}" fill="transparent" class="pl-hit" data-el="${esc(b.nome)}"><title>${esc(b.nome)}: toque para ver</title></rect>`;
    if (lj && d > 26) { const tx = R[0] + R[2] / 2, ty = R[1] + R[3] / 2 + 4, t = `${lj ? 'balanço' : 'beiral'} ${fmtF(b.b, 2)}`; s += b.lado % 2 ? `<text x="${tx}" y="${ty}" text-anchor="middle" class="mut" style="font-size:10px" transform="rotate(-90 ${tx} ${ty - 4})">${t}</text>` : `<text x="${tx}" y="${ty}" text-anchor="middle" class="mut" style="font-size:10px">${t}</text>` } }));
  const hitT = (v, mov) => `<title>${v.nome}${mov ? ': arraste para mover só este trecho; toque para ver o diagnóstico' : ': toque para ver o diagnóstico'}</title>`;
  o.cintas.forEach(v => { const sw = v.h > 40 ? 8 : 5, wc = worstCls(v.res), col = SVC[wc] || 'var(--acc)';
    if (v.dirX) { const mov = v.k > 0 && v.k < ny, hc = hot && hot.ax === 'y' && hot.k === v.k ? ' hot' : '', nd = v.def.nodes, xa = emL ? px(nodeX(nd[0][0], v.k)) : x0, xb = emL ? px(nodeX(nd[nd.length - 1][0], v.k)) : x0 + w, L = `x1="${xa}" x2="${xb}" y1="${py(gy[v.k])}" y2="${py(gy[v.k])}"`;
      s += `<line ${L} class="pl-v${hc}" stroke="${col}" stroke-width="${sw}"/><line ${L} class="pl-hit" data-el="${v.nome}"${mov ? ` data-ln="y:${v.k}"` : ''} stroke="transparent" stroke-width="22">${hitT(v, mov)}</line>`; return }
    for (let j = v.def.j0; j < v.def.j1; j++) { const a = B0[j].findIndex(x => Math.abs(x - v.def.at) < 1e-3); if (a < 0) continue; const mov = a > 0 && a < B[j].length - 1, x = px(B[j][a]), hc = hot && hot.ax === 'x' && hot.j === j && hot.a === a ? ' hot' : '', L = `x1="${x}" x2="${x}" y1="${py(gy[j])}" y2="${py(gy[j + 1])}"`;
      s += `<line ${L} class="pl-v${hc}" stroke="${col}" stroke-width="${sw}"/><line ${L} class="pl-hit" data-el="${v.nome}"${mov ? ` data-ln="x:${j}:${a}"` : ''} stroke="transparent" stroke-width="22">${hitT(v, mov)}</line>` } });
  (g.rem || []).forEach(k => { const [i, j] = k.split(',').map(Number), x = px(nodeX(i, j)), y = py(gy[j]), on = planSel === k; s += `<circle cx="${x}" cy="${y}" r="9" fill="${on ? '#2f6bff33' : 'none'}" stroke="${on ? '#2f6bff' : 'var(--ink)'}" stroke-dasharray="3 2"/><text x="${x + 11}" y="${y + 14}" style="font-size:10px" class="mut">vão livre</text><circle cx="${x}" cy="${y}" r="17" fill="transparent" data-n="${k}" class="pl-hit"/>` });
  (g.tBeam || []).forEach(k => { const [i, j] = k.split(',').map(Number), x = px(nodeX(i, j)), y = py(gy[j]), on = planSel === k; s += `<path d="M${x},${y - 7} l7,7 l-7,7 l-7,-7z" fill="${on ? '#2f6bff' : 'var(--card)'}" stroke="#2f6bff" stroke-width="2"/><circle cx="${x}" cy="${y}" r="16" fill="transparent" data-n="${k}" class="pl-hit"><title>Apoio na viga (sem pilar)</title></circle>` });
  o.pilares.forEach(P => { const k = P.i + ',' + P.j, x = px(nodeX(P.i, P.j)), y = py(gy[P.j]), on = planSel === k, pc = [worstCls(P.res), worstCls(P.sap)].includes('fail') ? 'fail' : [worstCls(P.res), worstCls(P.sap)].includes('warn') ? 'warn' : ''; s += `${pc ? `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" fill="none" stroke="${SVC[pc]}" stroke-width="3"/>` : ''}<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${on ? '#2f6bff' : 'var(--ink)'}"${on ? ' stroke="#2f6bff" stroke-width="6" stroke-opacity=".35"' : ''}/><text x="${x + 8}" y="${y - 8}" style="font-size:11px">${P.nome}</text><rect x="${x - 17}" y="${y - 17}" width="34" height="34" fill="transparent" data-n="${k}" class="pl-hit"><title>${P.nome}</title></rect>` });
  const pill = (cx, cy, t, attr, hc, rot) => { const tw = t.length * 6.6 + 10; return `<g ${attr} class="pl-cota${hc ? ' hot' : ''}"${rot ? ` transform="rotate(-90 ${cx} ${cy})"` : ''}><rect x="${cx - tw / 2}" y="${cy - 9}" width="${tw}" height="18" rx="5"/><text x="${cx}" y="${cy + 4}" text-anchor="middle">${t}</text></g>` };
  if (!band) { const A = B[0]; for (let i = 0; i < A.length - 1; i++) { const a = px(A[i]), b = px(A[i + 1]), hc = hot && hot.ax === 'x' && (i === hot.a - 1 || i === hot.a); s += `<path d="M${a},${yT - 14} H${b} M${a},${yT - 18} v8 M${b},${yT - 18} v8" stroke="var(--mut)" fill="none"/>` + pill((a + b) / 2, yT - 24, fmtF(A[i + 1] - A[i], 2), `data-cx="${i}"`, hc) } }
  else for (let j = 0; j < ny; j++) { const A = B[j], yy = j === ny - 1 ? yT - 24 : py(gy[j + 1]) + 14; if (j === ny - 1) for (let i = 0; i < A.length - 1; i++) { const a = px(A[i]), b = px(A[i + 1]); s += `<path d="M${a},${yT - 14} H${b} M${a},${yT - 18} v8 M${b},${yT - 18} v8" stroke="var(--mut)" fill="none"/>` }
    for (let i = 0; i < A.length - 1; i++) { const a = px(A[i]), b = px(A[i + 1]), hc = hot && hot.ax === 'x' && hot.j === j && (i === hot.a - 1 || i === hot.a); s += pill((a + b) / 2, yy, fmtF(A[i + 1] - A[i], 2), `data-cx="${j}:${i}"`, hc) } }
  for (let j = 0; j < ny; j++) { const a = py(gy[j]), b = py(gy[j + 1]), xm = x0 - ex[3] * sc - 14, hc = hot && hot.ax === 'y' && (j === hot.k - 1 || j === hot.k); s += `<path d="M${xm},${a} V${b} M${xm - 4},${a} h8 M${xm - 4},${b} h8" stroke="var(--mut)" fill="none"/>` + pill(xm - 10, (a + b) / 2, fmtF(gy[j + 1] - gy[j], 2), `data-cy="${j}"`, hc, true) }
  s += `<text x="${emL ? W / 2 : x0 + w / 2}" y="${y0 + h + ex[0] * sc + 20}" text-anchor="middle"${emL ? ' style="font-size:12px"' : ''}>${emL ? `casa em L · ${fmtF(X, 2)} × ${fmtF(Y, 2)} m · ${fmtF(o.area, 1)} m²` : `${fmtF(X, 2)} × ${fmtF(Y, 2)} m (eixo a eixo)`} · frente embaixo</text>`;
  return { s, vb: `0 0 ${W} ${h + y0 + ex[0] * sc + 30}`, sc };
}
function plantaObra(o) {
  const P = planInner(o, { gy: o.grid.gy }, null), ap = (o.apoios || []);
  const apH = ap.length ? `<div class="aps"><b>Encontros de parede sem pilar do outro lado</b>${ap.map(a => `<p class="${a.pil ? 'apil' : 'aviga'}"><i>${a.pil ? '■' : '◆'}</i>${esc(a.txt)}</p>`).join('')}</div>` : '';
  return `<div class="fig plan"><h4>Planta de formas: pilares, vigas e lajes</h4><p class="muted" style="margin:0 0 6px">Arraste uma parede (viga) para mudar o vão. As paredes em y mexem <b>só na faixa que você tocou</b>: o outro lado da casa fica no lugar. Onde uma parede encontra outra sem pilar, o app decide: apoia na viga (◆) se ela aguenta e o vão cabe, ou cria pilar e sapata novos.</p><svg class="dg" id="plansvg" viewBox="${P.vb}" role="img" aria-label="Planta da obra editável">${P.s}</svg>${legendSV}<div class="muted" style="font-size:12px;margin-top:2px">■ pilar · ◆ apoio de viga sobre viga · ◯ vão livre${(o.balancos || []).some(b => b.tipo === 'beiral') ? ' · ┈ beiral' : ''}${(o.balancos || []).some(b => b.tipo === 'laje') ? ' · ╌ laje em balanço' : ''}${o.casinha ? ' · <span style="color:#2f6bff">╌ casinha da caixa</span>' : ''}${S.f.obra.com && S.f.obra.com.on && S.f.obra.com.L.some(l => l.c.some(c => c.sub)) ? ' · ┅ parede divisória (sem viga)' : ''}</div><div id="plsel">${planSelHTML(o)}</div>${apH}${vaosHTML(o)}</div>`;
}
function planSelHTML(o) {
  if (!planSel) return '';
  const [i, j] = planSel.split(',').map(Number), g = o.grid;
  if (i > g.nx || j > g.ny) { planSel = null; return '' }
  const P = o.pilares.find(x => x.i === i && x.j === j), corner = g.canto ? g.canto.includes(planSel) : (i === 0 || i === g.nx) && (j === 0 || j === g.ny), tb = (g.tBeam || []).includes(planSel), ap = (o.apoios || []).find(a => a.key === planSel);
  const d = (arr, k) => [k > 0 ? fmtF(arr[k] - arr[k - 1], 2) : null, k < arr.length - 1 ? fmtF(arr[k + 1] - arr[k], 2) : null].filter(Boolean).join(' | ');
  const tit = P ? P.nome : tb ? 'Apoio de viga sobre viga (sem pilar)' : 'Vão livre (sem pilar)';
  const btn = corner ? '<span class="muted">Pilar de canto: fica no lugar.</span>' : P ? `<button class="btn sm" data-pl="rem">${ap ? 'Tirar o pilar (apoiar na viga)' : 'Retirar pilar (vão livre)'}</button>` : `<button class="btn sm" data-pl="add">${tb ? 'Pôr pilar e sapata aqui' : 'Recolocar pilar'}</button>`;
  return `<div class="plsel"><div><b>${tit}</b> <span class="muted">x = ${fmtF(g.gx[i], 2)} m · y = ${fmtF(g.gy[j], 2)} m${P ? ` · carga ${fmt(P.Nk, 1)} kN` : ''}</span>${g.bx ? '' : `<div class="muted">Vãos vizinhos: em x ${d(g.gx, i)} m · em y ${d(g.gy, j)} m</div>`}${ap ? `<div class="muted">${esc(ap.txt)}</div>` : ''}</div><div class="row">${btn}<button class="btn sm" data-pl="close">Fechar</button></div></div>`;
}
function vaosHTML(o) {
  const g = o.grid, B = bandsOf(g), band = !!g.bx || S.vaosBand;
  const row = (id, dz, lab, L, canDiv, jun) => `<div class="vrow"><label for="${id}">${lab}</label><span class="vin"><input id="${id}" data-vz="${dz}" inputmode="decimal" enterkeyhint="done" value="${fmtF(L, 2)}"> m</span><button class="btn sm" data-vdiv="${dz}"${canDiv ? '' : ' disabled'}>Dividir</button>${jun ? `<button class="btn sm" data-vjun="${dz}" aria-label="Juntar com o vão seguinte">Juntar</button>` : ''}</div>`;
  let hx = '';
  if (!band) { const A = B[0]; for (let i = 0; i < A.length - 1; i++) { const L = A[i + 1] - A[i]; hx += row(`vz-x-${i}`, `x:${i}`, `Vão ${i + 1}`, L, L >= 2, i < A.length - 2) } }
  else for (let j = g.ny - 1; j >= 0; j--) { const A = B[j]; hx += `<h6>Faixa ${j + 1} · y de ${fmtF(g.gy[j], 2)} a ${fmtF(g.gy[j + 1], 2)} m</h6>`; for (let i = 0; i < A.length - 1; i++) { const L = A[i + 1] - A[i]; hx += row(`vz-b${j}-${i}`, `b${j}:${i}`, `Vão ${i + 1}`, L, L >= 2, i < A.length - 2) } }
  let hy = ''; for (let i = 0; i < g.ny; i++) { const L = g.gy[i + 1] - g.gy[i]; hy += row(`vz-y-${i}`, `y:${i}`, `Vão ${i + 1}`, L, L >= 2, i < g.ny - 1) }
  const tog = g.ny > 1 ? (g.bx ? `<button class="btn sm" data-valign="1">Alinhar todas as faixas pela faixa 1</button>` : `<button class="btn sm" data-vband="1">${S.vaosBand ? 'Mesmas paredes em todas as faixas' : 'Paredes diferentes em cada faixa'}</button>`) : '';
  return `<details class="vaos" id="vaosdet"${S.vaosOpen ? ' open' : ''}><summary>Medidas de cada vão (${band ? 'por faixa' : `${g.nx} × ${g.ny} vãos`})</summary><h5>Comprimento (x) · total ${fmtF(g.gx[g.nx], 2)} m</h5>${hx}<div class="row" style="margin:4px 0 8px">${tog}</div><h5>Largura (y) · total ${fmtF(g.gy[g.ny], 2)} m</h5>${hy}<p class="muted">${band ? 'Cada faixa tem as suas paredes: mudar um vão de uma faixa ajusta o vão vizinho da mesma faixa e não mexe nas outras. ' : 'Mudar um vão empurra os seguintes e o tamanho total acompanha. '}“Dividir” põe uma nova parede (viga) no meio; “Juntar” tira a parede entre dois vãos. Na planta, arrastar mantém o total.</p></details>`;
}
function bindPlan() {
  const svg = $('plansvg'); if (!svg || !obraRes) return;
  const o = obraRes, g = o.grid, B0 = bandsOf(g), G = { gy: g.gy.slice(), bx: bandsOf(g), band: !!g.bx }, sc = planInner(o, G, null).sc;
  let drag = null;
  const toSvg = ev => { const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()) };
  const redraw = hot => { svg.innerHTML = planInner(o, G, hot).s };
  const SN = .05, MIN = 1;
  // trechos de parede em y tocados por um nó (i,k): [faixa, índice]
  const touch = (i, k) => { const x = g.gx[i], out = []; for (const j of [k - 1, k]) if (j >= 0 && j < g.ny) { const a = B0[j].findIndex(v => Math.abs(v - x) < 1e-3); if (a > 0 && a < B0[j].length - 1) out.push([j, a]) } return out };
  const placeX = (list, val) => { let lo = -Infinity, hi = Infinity; list.forEach(([j, a]) => { lo = Math.max(lo, G.bx[j][a - 1] + MIN); hi = Math.min(hi, G.bx[j][a + 1] - MIN) }); if (hi < lo) return false;
    let v = Math.round(val / SN) * SN; // encaixa na parede da faixa vizinha (realinha)
    list.forEach(([j]) => [j - 1, j + 1].forEach(o2 => { if (o2 >= 0 && o2 < g.ny && !list.some(([jj]) => jj === o2)) G.bx[o2].forEach(x => { if (Math.abs(x - val) < .3) v = x }) }));
    v = +Math.min(hi, Math.max(lo, v)).toFixed(3); list.forEach(([j, a]) => { G.bx[j][a] = v }); return true };
  const placeY = (k, val) => { const lo = G.gy[k - 1] + MIN, hi = G.gy[k + 1] - MIN; if (hi < lo) return false; G.gy[k] = +Math.min(hi, Math.max(lo, Math.round(val / SN) * SN)).toFixed(3); return true };
  svg.addEventListener('pointerdown', ev => {
    const t = ev.target.closest('[data-n],[data-ln],[data-el]'); if (!t) return;
    const q = toSvg(ev);
    if (!t.dataset.n && !t.dataset.ln) { drag = { el: t.dataset.el, cx: ev.clientX, cy: ev.clientY, ax: 'n', q }; ev.preventDefault(); return }
    if (t.dataset.n) { const [i, j] = t.dataset.n.split(',').map(Number); drag = { n: t.dataset.n, i, j, q, cx: ev.clientX, cy: ev.clientY, ax: null } }
    else { const pr = t.dataset.ln.split(':'); if (pr[0] === 'y') drag = { ax: 'y', k: +pr[1], v0: G.gy[+pr[1]] }; else { const j = +pr[1], a = +pr[2]; drag = { ax: 'x', list: [[j, a]], j, a, v0: G.bx[j][a] } } Object.assign(drag, { line: 1, q, cx: ev.clientX, cy: ev.clientY, el: t.dataset.el }) }
    try { svg.setPointerCapture(ev.pointerId) } catch (e) { }
    ev.preventDefault();
  });
  svg.addEventListener('pointermove', ev => {
    if (!drag) return; const q = toSvg(ev), dx = (q.x - drag.q.x) / sc, dy = -(q.y - drag.q.y) / sc;
    if (!drag.ax) {
      if (Math.hypot(ev.clientX - drag.cx, ev.clientY - drag.cy) < 6) return; drag.far = 1;
      const L = touch(drag.i, drag.j), cX = drag.i > 0 && drag.i < g.nx && L.length > 0, cY = drag.j > 0 && drag.j < g.ny, wantX = Math.abs(dx) >= Math.abs(dy);
      drag.ax = wantX ? (cX ? 'x' : cY ? 'y' : 'n') : (cY ? 'y' : cX ? 'x' : 'n');
      if (drag.ax === 'x') { drag.list = L; drag.j0 = L[0][0]; drag.a = L[0][1]; drag.v0 = G.bx[L[0][0]][L[0][1]] } if (drag.ax === 'y') { drag.k = drag.j; drag.v0 = G.gy[drag.j] }
    }
    if (drag.ax === 'n') return;
    if (drag.line && !drag.far) { if (Math.hypot(ev.clientX - drag.cx, ev.clientY - drag.cy) < 6) return; drag.far = 1 }
    const ok = drag.ax === 'x' ? placeX(drag.list, drag.v0 + dx) : placeY(drag.k, drag.v0 + dy);
    if (ok) { drag.moved = true; G.band = G.band || drag.ax === 'x'; redraw(drag.ax === 'x' ? { ax: 'x', j: drag.list[0][0], a: drag.list[0][1] } : { ax: 'y', k: drag.k }) }
  });
  const up = () => {
    if (!drag) return; const d = drag; drag = null;
    if (d.el && !d.moved && !(d.n)) { if (d.ax === 'n' || !d.far) { S.armOpen = false; openOd(d.el); $('odet').scrollIntoView({ block: 'start' }); return } }
    const changed = G.gy.some((v, i) => v !== g.gy[i]) || G.bx.some((A, j) => A.some((v, i) => v !== B0[j][i]));
    if (d.moved && changed) { let sel = d.n || null; if (d.n && d.ax === 'x') { const nx = unionX(G.bx), xv = G.bx[d.list[0][0]][d.list[0][1]], ii = nx.findIndex(v => Math.abs(v - xv) < 1e-3); sel = ii >= 0 ? ii + ',' + d.j : null } commitMalha({ gy: G.gy.slice(), bx: G.bx.map(a => a.slice()), rem: g.rem.slice(), fix: (g.fix || []).slice() }, { planSel: sel, sel }); return }
    redraw(null);
    if (d.n && !d.moved) { planSel = planSel === d.n ? null : d.n; redraw(null); $('plsel').innerHTML = planSelHTML(o) }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', ev => { const t = ev.target.closest('[data-cx],[data-cy]'); if (!t) return; let id; if (t.dataset.cy !== undefined) id = `vz-y-${t.dataset.cy}`; else { const c = t.dataset.cx; if (c.includes(':')) { const [j, i] = c.split(':'); S.vaosBand = true; id = `vz-b${j}-${i}` } else id = `vz-x-${c}` } const det = $('vaosdet'); S.vaosOpen = true; det.open = true; let inp = $(id); if (!inp) { renderObra(); inp = $(id) } if (!inp) return; $('vaosdet').open = true; inp.scrollIntoView({ block: 'center' }); inp.focus(); inp.select() });
  const det = $('vaosdet'); if (det) det.addEventListener('toggle', () => { S.vaosOpen = det.open });
}

/* ---------- 3D ---------- */
let three = null, view3 = null; window.__v3 = () => view3;
function loadThree() {
  if (three) return three;
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s) });
  three = load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js').then(() => load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'));
  three.catch(() => { three = null });
  return three;
}
const TINT = { ok: 0xa7dcb3, warn: 0xffd65c, fail: 0xff6b5e, out: 0xb0b8c0, pend: 0xe8c27a }, TINTO = { ok: 0x3fae6a, warn: 0xf2b705, fail: 0xe0352b, out: 0x8a949e, pend: 0xc9922e };
function model(tipo, r) {      // tudo em metros: x comprimento, y altura, z largura
  const B = [], R = [], D = [], add = (p, s, col, op = .35, frus, tag) => B.push({ p, s, col, op, frus, tag }), bar = (pts, phi, col) => R.push({ pts, r: Math.max(phi / 2000, .0025), col }), dim = (a, b, t, off) => D.push({ a, b, t, off });
  const cm = v => `${fmt(v * 100, 0)} cm`, mm = v => v >= 1 ? `${fmtF(v, 2)} m` : cm(v);
  if (tipo === 'viga') {
    const p = r.inp, b = p.b / 100, h = p.h / 100, L = r.fr.Ltot, c = (p.c ?? M.CAA[p.caa].vp) / 100, t = r.est.phit / 1000;
    add([L / 2, h / 2, 0], [L, h, b], 0xbfc4c0, .28);
    dim([0, -0.02, b / 2], [0, h + .02, b / 2], `altura h = ${cm(h)}`, [-1, 0, 1]); dim([0, h, -b / 2], [0, h, b / 2], `largura b = ${cm(b)}`, [-1, 1, 0]); dim([0, h, -b / 2], [L, h, -b / 2], `comprimento ${mm(L)}`, [0, 1, -1]);
    if (r.env) { const z = vigaZonas(r).pts; let a = null; z.forEach((q, i) => { const c = clsU(q.u), nx = z[i + 1], end = !nx || clsU(nx.u) !== c; if (c !== 'ok' && a === null) a = i ? (z[i - 1].x + q.x) / 2 : 0; if (a !== null && end) { const bx = nx ? (q.x + nx.x) / 2 : L; add([(a + bx) / 2, h / 2, 0], [Math.max(.02, bx - a), h * 1.04, b * 1.06], c === 'fail' ? 0xff2d2d : 0xffc21a, .42); a = null } }) }
    r.fr.xs.forEach((x, i) => { if (p.sup[i] !== 'l') add([x, -0.15, 0], [0.2, 0.3, b + .06], 0x6b7378, .9) });
    const yI = c + t + r.inf.phi / 2000, yS = h - c - t - r.sup.phi / 2000, zs = n => { const z0 = -b / 2 + c + t + .006, z1 = b / 2 - c - t - .006; return [...Array(n)].map((_, i) => n > 1 ? z0 + i * (z1 - z0) / (n - 1) : 0) };
    const iN1 = r.inf.n1 ?? Math.min(r.inf.n, r.inf.perLayer || r.inf.n), sN1 = r.sup.n1 ?? r.sup.n, dI = (r.inf.phi / 10 + (r.inf.av || 2)) / 100, dS = (r.sup.phi / 10 + (r.sup.av || 2)) / 100;
    const on = (n2, n1) => { const z1 = zs(n1); return [...Array(n2)].map((_, i) => z1[n2 > 1 ? Math.round(i * (n1 - 1) / (n2 - 1)) : 0]) };
    zs(iN1).forEach(z => bar([[c, yI, z], [L - c, yI, z]], r.inf.phi)); if (r.inf.n > iN1) on(r.inf.n - iN1, iN1).forEach(z => bar([[c, yI + dI, z], [L - c, yI + dI, z]], r.inf.phi));
    zs(sN1).forEach(z => bar([[c, yS, z], [L - c, yS, z]], r.sup.phi)); if (r.sup.n > sN1) on(r.sup.n - sN1, sN1).forEach(z => bar([[c, yS - dS, z], [L - c, yS - dS, z]], r.sup.phi));
    if (r.pele) { const zp = b / 2 - c - t - r.pele.phi / 2000; for (let i = 1; i <= r.pele.n; i++) { const yy = c + t + i * (h - 2 * c - 2 * t) / (r.pele.n + 1); [-zp, zp].forEach(z => bar([[c, yy, z], [L - c, yy, z]], r.pele.phi, 0x0ea5a4)) } }
    const nE = Math.min(120, Math.ceil((L - 2 * c) * 100 / r.est.s) + 1), y0 = c, y1 = h - c, z0 = -b / 2 + c, z1 = b / 2 - c;
    for (let i = 0; i < nE; i++) { const x = c + i * (L - 2 * c) / (nE - 1); bar([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0]], r.est.phit, 0xd9a066) }
  }
  if (tipo === 'pilar') {
    const p = r.inp, b = p.b / 100, h = p.h / 100, H = p.H || p.le, c = (p.c ?? M.CAA[p.caa].vp) / 100;
    add([0, H / 2, 0], [b, H, h], TINT[worstCls(r)] || 0xbfc4c0, .3);
    dim([-b / 2, H, h / 2], [b / 2, H, h / 2], `b = ${cm(b)}`, [0, 1, 1]); dim([b / 2, H, -h / 2], [b / 2, H, h / 2], `h = ${cm(h)}`, [1, 1, 0]); dim([-b / 2, 0, -h / 2], [-b / 2, H, -h / 2], `altura ${mm(H)}`, [-1, 0, -1]);
    r.arm.L.P.forEach(q => bar([[q[0] / 100 - b / 2, -0.3, q[1] / 100 - h / 2], [q[0] / 100 - b / 2, H + r.transp / 100, q[1] / 100 - h / 2]], r.arm.phi));
    const nE = Math.min(80, Math.ceil(H * 100 / r.est.s) + 1);
    for (let i = 0; i < nE; i++) { const y = .05 + i * (H - .1) / (nE - 1), x0 = -b / 2 + c, x1 = b / 2 - c, z0 = -h / 2 + c, z1 = h / 2 - c; bar([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]], r.est.phit, 0xd9a066) }
  }
  if (tipo === 'laje') {
    const p = r.inp, h = p.h / 100, c = (p.c ?? M.CAA[p.caa].laje) / 100;
    add([p.lx / 2, h / 2, p.ly / 2], [p.lx, h, p.ly], TINT[worstCls(r)] || 0xbfc4c0, .27);
    dim([0, h, 0], [p.lx, h, 0], `lx = ${mm(p.lx)}`, [0, 1, -1]); dim([p.lx, h, 0], [p.lx, h, p.ly], `ly = ${mm(p.ly)}`, [1, 1, 0]); dim([0, 0, p.ly], [0, h, p.ly], `espessura ${cm(h)}`, [-1, 0, 1]);
    if (!p.balanco) {
      const nx = Math.min(60, Math.floor((p.ly - 2 * c) * 100 / r.arm.x.s) + 1), ny = Math.min(60, Math.floor((p.lx - 2 * c) * 100 / r.arm.y.s) + 1);
      for (let i = 0; i < nx; i++) { const z = c + i * (p.ly - 2 * c) / Math.max(1, nx - 1); bar([[c, c, z], [p.lx - c, c, z]], r.arm.x.phi) }
      for (let i = 0; i < ny; i++) { const x = c + i * (p.lx - 2 * c) / Math.max(1, ny - 1); bar([[x, c + .008, c], [x, c + .008, p.ly - c]], r.arm.y.phi, 0xc0703f) }
      r.arm.neg.forEach((a, e) => { if (!a) return; const len = 0.25 * Math.min(p.lx, p.ly), n = Math.min(40, Math.floor(((e % 2 ? p.ly : p.lx) - 2 * c) * 100 / a.s) + 1); for (let i = 0; i < n; i++) { const t = c + i * ((e % 2 ? p.ly : p.lx) - 2 * c) / Math.max(1, n - 1), y = h - c; if (e === 0) bar([[t, y, 0], [t, y, len]], a.phi, 0xe0605a); if (e === 2) bar([[t, y, p.ly - len], [t, y, p.ly]], a.phi, 0xe0605a); if (e === 1) bar([[p.lx - len, y, t], [p.lx, y, t]], a.phi, 0xe0605a); if (e === 3) bar([[0, y, t], [len, y, t]], a.phi, 0xe0605a) } });
    } else {
      const a = r.arm.neg[3], n = Math.min(60, Math.floor((p.ly - 2 * c) * 100 / a.s) + 1);
      for (let i = 0; i < n; i++) { const z = c + i * (p.ly - 2 * c) / Math.max(1, n - 1); bar([[-p.lx, h - c, z], [p.lx - c, h - c, z], [p.lx - c, c, z]], a.phi, 0xe0605a) }
      add([-0.07, -0.2, p.ly / 2], [0.14, 0.4, p.ly], 0x6b7378, .9);
    }
  }
  if (tipo === 'sapata') {
    const d = r.dim, p = r.inp, c = (p.c ?? 3) / 100, h1 = d.h - d.h0;
    const tc = TINT[worstCls(r)] || 0xbfc4c0; add([0, d.h0 / 2, 0], [d.A, d.h0, d.B], tc, .3);
    dim([-d.A / 2, 0, d.B / 2], [d.A / 2, 0, d.B / 2], `A = ${mm(d.A)}`, [0, -1, 1]); dim([d.A / 2, 0, -d.B / 2], [d.A / 2, 0, d.B / 2], `B = ${mm(d.B)}`, [1, -1, 0]); dim([-d.A / 2, 0, -d.B / 2], [-d.A / 2, d.h, -d.B / 2], `altura ${cm(d.h)}`, [-1, 0, -1]);
    add([0, d.h0 + h1 / 2, 0], [d.A, h1, d.B], tc, .3, [p.a0 / 100 + .05, p.b0 / 100 + .05]);
    add([0, d.h + .3, 0], [p.a0 / 100, .6, p.b0 / 100], 0x9aa1a6, .35);
    add([0, -0.025, 0], [d.A + .1, .05, d.B + .1], 0x6b7378, .8);
    const ax = r.arm.ax, by = r.arm.by, up = d.h - 2 * c;
    for (let i = 0; i < ax.n; i++) { const z = -d.B / 2 + c + i * (d.B - 2 * c) / Math.max(1, ax.n - 1); bar([[-d.A / 2 + c, c + up * .6, z], [-d.A / 2 + c, c, z], [d.A / 2 - c, c, z], [d.A / 2 - c, c + up * .6, z]], ax.phi) }
    for (let i = 0; i < by.n; i++) { const x = -d.A / 2 + c + i * (d.A - 2 * c) / Math.max(1, by.n - 1); bar([[x, c + .012 + up * .6, -d.B / 2 + c], [x, c + .012, -d.B / 2 + c], [x, c + .012, d.B / 2 - c], [x, c + .012 + up * .6, d.B / 2 - c]], by.phi, 0xc0703f) }
    const a0 = p.a0 / 100, b0 = p.b0 / 100, cc = .035;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => bar([[sx * (a0 / 2 - cc) + sx * .12, c + .03, sz * (b0 / 2 - cc)], [sx * (a0 / 2 - cc), c + .03, sz * (b0 / 2 - cc)], [sx * (a0 / 2 - cc), d.h + .6, sz * (b0 / 2 - cc)]], p.phiPilar, 0xe0605a));
  }
  if (tipo === 'obra') {
    const o = r, g = o.grid, pd = r.inp.pd, Df = r.inp.Df, hl = o.hLaje / 100, X = g.gx[g.nx], Y = g.gy[g.ny];
    o.pilares.forEach(P => { const x = g.gx[P.i], z = g.gy[P.j], d = P.sap.dim, tag = { ix: P.i, iz: P.j, pil: P.i + ',' + P.j }, cs = TINTO[worstCls(P.sap)], cp = TINTO[worstCls(P.res)];
      add([x, -Df + d.h0 / 2, z], [d.A, d.h0, d.B], cs, .9, null, Object.assign({ el: 'S' + P.nome.slice(1) }, tag)); add([x, -Df + d.h0 + (d.h - d.h0) / 2, z], [d.A, d.h - d.h0, d.B], cs, .9, [P.b / 100 + .05, P.h / 100 + .05], Object.assign({ el: 'S' + P.nome.slice(1) }, tag));
      add([x, (-Df + d.h + pd) / 2, z], [P.b / 100, pd + Df - d.h, P.h / 100], cp, .95, null, Object.assign({ el: P.nome }, tag)) });
    (g.rem || []).forEach(k => { const [i, j] = k.split(',').map(Number); add([g.gx[i], pd / 2, g.gy[j]], [.3, pd, .3], 0x4ea1ff, .4, null, { ix: i, iz: j, ghost: k }) });
    (g.tBeam || []).forEach(k => { const [i, j] = k.split(',').map(Number); add([g.gx[i], pd - .02, g.gy[j]], [.2, .2, .2], 0x2f6bff, .7, null, { ix: i, iz: j, ghost: k }) });
    const beam = (v, y, col, op) => { const b = v.b / 100, h = v.h / 100, f = v.def ? v.def.from : 0, t = v.def ? v.def.to : (v.dirX ? X : Y), Lb = t - f; if (v.dirX) add([(f + t) / 2, y(h), g.gy[v.k]], [Lb, h, b], col, op, null, { iz: v.k, el: v.nome }); else add([g.gx[v.k], y(h), (f + t) / 2], [b, h, Lb], col, op, null, { ix: v.k, el: v.nome, iz0: v.def ? v.def.j0 : 0 }) };
    o.balds.forEach(v => beam(v, h => -h / 2 + .1, TINTO[worstCls(v.res)], .9));
    o.cintas.forEach(v => beam(v, h => pd - h / 2, TINTO[worstCls(v.res)], .95));
    if (g.emL) o.lajes.forEach(L => { const xa = g.gx[L.i0], xb = g.gx[L.i1], ya = g.gy[L.j], yb = g.gy[L.j + 1]; if (!o.semLaje) add([(xa + xb) / 2, pd + hl / 2, (ya + yb) / 2], [xb - xa + .02, hl, yb - ya + .02], 0xd8dcd8, .45); else add([(xa + xb) / 2, pd + .02, (ya + yb) / 2], [xb - xa + .02, .02, yb - ya + .02], 0xc0703f, .18) });
    else if (!o.semLaje) add([X / 2, pd + hl / 2, Y / 2], [X + .14, hl, Y + .14], 0xd8dcd8, .45);
    else add([X / 2, pd + .02, Y / 2], [X + .3, .02, Y + .3], 0xc0703f, .18);
    (o.balancos || []).forEach(Bl => { const b = Bl.b, lj = Bl.tipo === 'laje', t = lj ? (Bl.h || 10) / 100 : .02, y = lj ? pd + t / 2 : pd + .03, col = lj ? (TINTO[worstCls(Bl.res)] || 0xd8dcd8) : 0xc0703f, op = lj ? .6 : .3;
      (g.emL && Bl.seg ? Bl.seg : [{ a: 0, b: Bl.lado % 2 ? Y : X, at: Bl.lado === 0 || Bl.lado === 3 ? 0 : Bl.lado === 1 ? X : Y }]).forEach(e => { const m = (e.a + e.b) / 2, Ls = e.b - e.a;
        const c = Bl.lado === 0 ? [[m, y, e.at - b / 2], [Ls, t, b]] : Bl.lado === 2 ? [[m, y, e.at + b / 2], [Ls, t, b]] : Bl.lado === 1 ? [[e.at + b / 2, y, m], [b, t, Ls]] : [[e.at - b / 2, y, m], [b, t, Ls]];
        add(c[0], c[1], col, op, null, { el: Bl.nome }) }) });
    const top = pd + (o.semLaje ? 0 : hl);
    if (o.casinha) { const L = o.lajes[o.casinha.laje], hc = o.casinha.h, t = .14; if (L) { const xa = g.gx[L.i0], xb = g.gx[L.i1], za = g.gy[L.j], zb = g.gy[L.j + 1], y = top + hc / 2, tg = { el: o.casinha.nome };
      add([(xa + xb) / 2, y, za], [xb - xa, hc, t], 0x9fb8ff, .45, null, tg); add([(xa + xb) / 2, y, zb], [xb - xa, hc, t], 0x9fb8ff, .45, null, tg); add([xa, y, (za + zb) / 2], [t, hc, zb - za], 0x9fb8ff, .45, null, tg); add([xb, y, (za + zb) / 2], [t, hc, zb - za], 0x9fb8ff, .45, null, tg);
      add([(xa + xb) / 2, top + hc + .03, (za + zb) / 2], [xb - xa + .3, .03, zb - za + .3], 0xc0703f, .5, null, tg) } }
    if (r.inp.platibanda > 0 && g.ext) { const hp = r.inp.platibanda, t = .14; g.ext.forEach(e => { const B = (o.balancos || []).find(b => b.tipo === 'laje' && b.lado === e.lado && b.h && (b.seg || []).some(q => Math.abs(q.at - e.at) < 1e-6 && Math.abs(q.a - e.a) < 1e-6)), off = B ? B.b : 0, L = e.b - e.a + (e.lado % 2 ? 0 : 0), m = (e.a + e.b) / 2, y = top + hp / 2;
      if (e.lado === 0) add([m, y, e.at - off], [L, hp, t], 0xd9b38c, .55); else if (e.lado === 2) add([m, y, e.at + off], [L, hp, t], 0xd9b38c, .55); else if (e.lado === 1) add([e.at + off, y, m], [t, hp, L], 0xd9b38c, .55); else add([e.at - off, y, m], [t, hp, L], 0xd9b38c, .55) }) }
    dim([0, -Df, -0.6], [X, -Df, -0.6], `${mm(X)}`, [0, 0, -1]); dim([X + .6, -Df, 0], [X + .6, -Df, Y], `${mm(Y)}`, [1, 0, 0]); dim([-0.6, 0, -0.6], [-0.6, pd, -0.6], `pé-direito ${mm(pd)}`, [-1, 0, -1]);
  }
  return { B, R, D };
}
async function show3D(el, tipo, r, onBack, opt = {}) {
  el.innerHTML = '<div class="msg">Carregando o 3D…</div>';
  try { await loadThree() } catch (e) { el.innerHTML = '<div class="msg">Não foi possível carregar o 3D. Confira a internet e tente de novo.</div>'; return }
  if (view3) { view3.stop(); view3 = null }
  const T3 = window.THREE, W = el.clientWidth, H = el.clientHeight;
  const ren = new T3.WebGLRenderer({ antialias: true, alpha: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio)); ren.setSize(W, H);
  el.innerHTML = ''; el.appendChild(ren.domElement);
  const hint = document.createElement('div'); hint.className = 'hint'; hint.textContent = 'Arraste para girar · dois dedos para aproximar'; el.appendChild(hint);
  const bar3 = document.createElement('div'); bar3.className = 'bar3'; bar3.innerHTML = '<button type="button" data-b3="back">← Voltar</button><button type="button" data-b3="fit">Centralizar</button>'; el.appendChild(bar3);
  const sc = new T3.Scene(), cam = new T3.PerspectiveCamera(40, W / H, 0.01, 500);
  sc.add(new T3.HemisphereLight(0xffffff, 0x445566, 0.9)); const dl = new T3.DirectionalLight(0xffffff, 0.8); dl.position.set(5, 10, 7); sc.add(dl);
  const md = model(tipo, r), grp = new T3.Group();
  if (tipo === 'obra') { grp.scale.z = -1; grp.updateMatrixWorld(true) }   // y da planta vira -z: frente de frente para a câmera e o modelo não sai espelhado
  md.B.forEach(b => {
    let geo;
    if (b.frus) { const [tA, tB] = b.frus, A = b.s[0] / 2, Bz = b.s[2] / 2, h = b.s[1] / 2, a = tA / 2, bb = tB / 2; const v = [-A, -h, -Bz, A, -h, -Bz, A, -h, Bz, -A, -h, Bz, -a, h, -bb, a, h, -bb, a, h, bb, -a, h, bb]; const idx = [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]; geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals() }
    else geo = new T3.BoxGeometry(...b.s);
    const mesh = new T3.Mesh(geo, new T3.MeshStandardMaterial({ color: b.col, transparent: b.op < 1, opacity: b.op, roughness: .9, depthWrite: b.op > .6 }));
    mesh.position.set(...b.p); mesh.userData = Object.assign({ base: b.p.slice(), c0: b.col }, b.tag || {}); grp.add(mesh);
    if (b.op < .6) { const gh = b.tag && b.tag.ghost, ed = new T3.LineSegments(new T3.EdgesGeometry(geo), new T3.LineBasicMaterial({ color: gh ? 0x4ea1ff : 0x9aa4aa, transparent: true, opacity: gh ? .9 : .5 })); ed.position.set(...b.p); ed.userData = Object.assign({ base: b.p.slice() }, b.tag || {}); grp.add(ed) }
  });
  // barras: cada trecho reto é um cilindro (sem torção nas dobras); nas dobras, uma esfera do mesmo diâmetro
  const mats = {}, grpBy = {};
  md.R.forEach(b => {
    const col = b.col || 0xb5652e, k = col + '|' + b.r.toFixed(4), G = grpBy[k] || (grpBy[k] = { col, r: b.r, seg: [], joint: [] });
    for (let i = 1; i < b.pts.length; i++) G.seg.push([b.pts[i - 1], b.pts[i]]);
    for (let i = 1; i < b.pts.length - 1; i++) G.joint.push(b.pts[i]);
  });
  const Y1 = new T3.Vector3(0, 1, 0), mtx = new T3.Matrix4(), qt = new T3.Quaternion(), vA = new T3.Vector3(), vB = new T3.Vector3(), vD = new T3.Vector3(), one = new T3.Vector3(1, 1, 1);
  Object.values(grpBy).forEach(G => {
    const mat = mats[G.col] || (mats[G.col] = new T3.MeshStandardMaterial({ color: G.col, metalness: .45, roughness: .45 }));
    const cyl = new T3.InstancedMesh(new T3.CylinderGeometry(G.r, G.r, 1, 10, 1, true), mat, G.seg.length);
    G.seg.forEach(([a, b], n) => { vA.fromArray(a); vB.fromArray(b); vD.subVectors(vB, vA); const len = vD.length() || 1e-6; qt.setFromUnitVectors(Y1, vD.normalize()); mtx.compose(vA.clone().add(vB).multiplyScalar(.5), qt, new T3.Vector3(1, len, 1)); cyl.setMatrixAt(n, mtx) });
    cyl.instanceMatrix.needsUpdate = true; grp.add(cyl);
    if (G.joint.length) { const sp = new T3.InstancedMesh(new T3.SphereGeometry(G.r, 10, 8), mat, G.joint.length); G.joint.forEach((a, n) => { mtx.compose(vA.fromArray(a), qt.identity(), one); sp.setMatrixAt(n, mtx) }); sp.instanceMatrix.needsUpdate = true; grp.add(sp) }
  });
  // cotas do concreto (linhas pretas com marcas) — separadas das barras
  const dimEls = [];
  if (md.D && md.D.length) {
    const sz0 = new T3.Box3().setFromObject(grp).getSize(new T3.Vector3()).length(), off = Math.max(.06, sz0 * .045), tk = off * .35, pts = [];
    md.D.forEach(d => { const o = new T3.Vector3(...d.off).normalize().multiplyScalar(off), a = new T3.Vector3(...d.a).add(o), b = new T3.Vector3(...d.b).add(o), t = new T3.Vector3(...d.off).normalize().multiplyScalar(tk);
      pts.push(a, b, new T3.Vector3(...d.a), a.clone().add(t), new T3.Vector3(...d.b), b.clone().add(t)); dimEls.push({ m: a.clone().add(b).multiplyScalar(.5).add(t), t: d.t }) });
    const lg = new T3.BufferGeometry().setFromPoints(pts); grp.add(new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: 0x1c2430 })));
  }
  sc.add(grp);
  const box = new T3.Box3().setFromObject(grp), ctr = box.getCenter(new T3.Vector3()), size = box.getSize(new T3.Vector3()).length();
  const vf = cam.fov * Math.PI / 360, hf = Math.atan(Math.tan(vf) * cam.aspect), dist = size / 2 / Math.tan(Math.min(vf, hf)) * 1.05;
  cam.position.copy(ctr).add(new T3.Vector3(.55, .45, .7).normalize().multiplyScalar(dist)); cam.lookAt(ctr);
  const ctl = new T3.OrbitControls(cam, ren.domElement); ctl.target.copy(ctr); ctl.enableDamping = true; ctl.update();
  const home = cam.position.clone();
  if (opt.cam) { cam.position.fromArray(opt.cam.p); ctl.target.fromArray(opt.cam.t); ctl.update() }
  bar3.addEventListener('click', ev => { const k = ev.target.closest('[data-b3]'); if (!k) return; if (k.dataset.b3 === 'fit') { cam.position.copy(home); ctl.target.copy(ctr); ctl.update() } else { if (view3) { view3.stop(); view3 = null } if (onBack) onBack() } });
  const dlab = document.createElement('div'); dlab.className = 'dim3'; el.appendChild(dlab);
  const drawDims = () => { if (!dimEls.length) return; const w = el.clientWidth, h = el.clientHeight; let html = ''; dimEls.forEach(d => { const v = d.m.clone().applyMatrix4(grp.matrixWorld).project(cam); if (v.z > 1) return; html += `<span style="left:${((v.x + 1) / 2 * w).toFixed(0)}px;top:${((1 - v.y) / 2 * h).toFixed(0)}px">${d.t}</span>` }); if (dlab.innerHTML !== html) dlab.innerHTML = html };
  let run = true, fr = 0; const loop = () => { if (!run) return; ctl.update(); ren.render(sc, cam); if (!(fr++ % 3)) drawDims(); requestAnimationFrame(loop) }; loop();
  const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }); ro.observe(el);
  view3 = { stop() { run = false; ro.disconnect(); ren.dispose(); sc.traverse(o => { o.geometry && o.geometry.dispose() }) }, cam: () => ({ p: cam.position.toArray(), t: ctl.target.toArray() }), pt: (x, y, z) => { const v = new T3.Vector3(x, y, z).applyMatrix4(grp.matrixWorld).project(cam), b = ren.domElement.getBoundingClientRect(); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height] } };
  if (tipo === 'obra' && opt.edit) editObra3D({ T3, el, ren, cam, ctl, grp, r, edit: opt.edit, sel: opt.sel, hint, onEl: opt.onEl });
}
/* edição da obra no 3D: tocar num pilar, arrastar a fila, retirar/recolocar */
function editObra3D({ T3, el, ren, cam, ctl, grp, r, edit, sel: sel0, hint, onEl }) {
  const g = r.grid, pd = r.inp.pd, SNAP = .05, MIN = 1.0, rem = g.rem.slice(), fix = (g.fix || []).slice(), tb = (g.tBeam || []).slice();
  hint.textContent = 'Toque num pilar para mover ou retirar';
  const gx = g.gx.slice(), gy = g.gy.slice();
  const labs = document.createElement('div'); labs.className = 'labs3'; el.appendChild(labs);
  const pan = document.createElement('div'); pan.className = 'pan3'; pan.hidden = true; el.after(pan);
  const ray = new T3.Raycaster(), v2 = new T3.Vector2(), ground = new T3.Plane(new T3.Vector3(0, 1, 0), 0);
  const picks = [], hitMat = new T3.MeshBasicMaterial({ visible: false });
  const nodes = [...r.pilares.map(P => P.i + ',' + P.j), ...rem, ...tb];
  nodes.forEach(k => { const [i, j] = k.split(',').map(Number), m = new T3.Mesh(new T3.BoxGeometry(.8, pd + 1.2, .8), hitMat); m.position.set(gx[i], pd / 2, gy[j]); m.userData = { ix: i, iz: j, k, base: [gx[i], pd / 2, gy[j]] }; grp.add(m); picks.push(m) });
  let sel = null, drag = null;
  const pilAt = k => r.pilares.find(P => P.i + ',' + P.j === k);
  const isCorner = (i, j) => g.canto ? g.canto.includes(i + ',' + j) : (i === 0 || i === g.nx) && (j === 0 || j === g.ny);
  const canX = i => !g.bx && i > 0 && i < g.nx, canZ = j => j > 0 && j < g.ny;
  const fm = v => v < 1 ? fmt(v * 100, 0) + ' cm' : fmtF(v, 2) + ' m';
  const tint = () => grp.children.forEach(m => { const u = m.userData; if (!m.isMesh || u.c0 === undefined || !(u.pil || u.ghost)) return; const on = sel && (u.pil === sel || u.ghost === sel); m.material.color.setHex(on ? 0x2f6bff : u.c0); m.material.emissive && m.material.emissive.setHex(on ? 0x10245e : 0) });
  const proj = (x, y, z) => { const v = new T3.Vector3(x, y, z).applyMatrix4(grp.matrixWorld).project(cam); return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight, v.z < 1] };
  const drawLabels = () => {
    if (!sel) { labs.innerHTML = ''; return }
    const [i, j] = sel.split(',').map(Number), L = [];
    const chain = (arr, k, axX) => { if (drag && drag.ax && drag.ax !== (axX ? 'x' : 'z')) return; const y = pd + (axX ? .35 : 1.15); for (const a of [k - 1, k]) if (a >= 0 && a < arr.length - 1) { const m = (arr[a] + arr[a + 1]) / 2, [sx, sy, vis] = axX ? proj(m, y, gy[j]) : proj(gx[i], y, m); if (vis) L.push({ x: sx, y: sy, c: drag && drag.ax === (axX ? 'x' : 'z') ? 'hot' : '', t: fm(arr[a + 1] - arr[a]) }) } };
    chain(gx, i, true); chain(gy, j, false);
    L.forEach((q, n) => { for (let t = 0; t < 6; t++) { const hit = L.slice(0, n).some(o => Math.abs(o.x - q.x) < 78 && Math.abs(o.y - q.y) < 30); if (!hit) break; q.y += 32 } });
    const h = L.map(q => `<span class="${q.c}" style="left:${q.x.toFixed(1)}px;top:${q.y.toFixed(1)}px">${q.t}</span>`).join(''); if (labs.innerHTML !== h) labs.innerHTML = h;
  };
  const panel = () => {
    if (!sel) { pan.hidden = true; return }
    const [i, j] = sel.split(',').map(Number), ghost = rem.includes(sel) || tb.includes(sel), isTb = tb.includes(sel), P = pilAt(sel);
    const inp = (ax, k) => { const arr = ax === 'x' ? gx : gy; return `<label>${ax === 'x' ? 'Distância até a fila da esquerda' : 'Distância até a fila de trás'}<span><input inputmode="decimal" data-e3="${ax}" value="${fmtF(arr[k] - arr[k - 1], 2)}"> m</span></label>` };
    pan.hidden = false;
    pan.innerHTML = `<div class="ph"><b>${isTb ? 'Apoio de viga sobre viga' : ghost ? 'Vão livre (sem pilar)' : P.nome}</b><button type="button" data-e3="close" aria-label="Fechar">✕</button></div>
      <div class="muted">x = ${fmtF(gx[i], 2)} m · y = ${fmtF(gy[j], 2)} m${P ? ` · carga ${fmt(P.Nk, 1)} kN` : ''}</div>
      ${canX(i) || canZ(j) ? `<div class="muted">Arraste ${ghost ? 'o ponto' : 'o pilar'} para mover a fila (passo de 5 cm), ou digite a medida:</div>${canX(i) ? inp('x', i) : ''}${canZ(j) ? inp('z', j) : ''}` : isCorner(i, j) ? '<div class="muted">Pilar de canto: fica no lugar, porque marca o tamanho da casa.</div>' : ''}${g.bx && i > 0 && i < g.nx ? '<div class="muted">Cada faixa tem as suas paredes: para mover em x, arraste a parede na planta 2D (só aquele trecho mexe).</div>' : ''}
      ${isCorner(i, j) ? '' : isTb ? '<button type="button" class="btn sm" data-e3="fix">Pôr pilar e sapata aqui</button>' : ghost ? '<button type="button" class="btn sm" data-e3="add">Recolocar o pilar aqui</button>' : '<button type="button" class="btn sm" data-e3="rem">Retirar este pilar (deixar vão livre)</button>'}`;
  };
  const select = k => { sel = k; tint(); panel(); drawLabels() };
  const ndc = ev => { const b = ren.domElement.getBoundingClientRect(); v2.set((ev.clientX - b.left) / b.width * 2 - 1, -(ev.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(v2, cam) };
  const pick = ev => { ndc(ev); const h = ray.intersectObjects(picks, false)[0]; return h ? h.object.userData : null };
  const onGround = ev => { ndc(ev); const pt = new T3.Vector3(); return ray.ray.intersectPlane(ground, pt) ? grp.worldToLocal(pt) : null };
  const place = (ax, k, val) => {
    const arr = ax === 'x' ? gx : gy, lo = arr[k - 1] + MIN, hi = arr[k + 1] - MIN; if (hi < lo) return false;
    arr[k] = +Math.min(hi, Math.max(lo, Math.round(val / SNAP) * SNAP)).toFixed(3);
    grp.children.forEach(m => { const u = m.userData; if (!u.base) return; if (ax === 'x' && u.ix === k) m.position.x = u.base[0] + arr[k] - g.gx[k]; if (ax === 'z' && u.iz === k) m.position.z = u.base[2] + arr[k] - g.gy[k] });
    return true;
  };
  const commit = () => { hint.textContent = 'Recalculando a obra…'; setTimeout(() => edit({ gx: gx.slice(), gy: gy.slice(), rem: rem.slice(), fix: fix.slice(), sel }), 20) };
  el.addEventListener('pointerdown', ev => {
    if (ev.target !== ren.domElement) return;
    const u = pick(ev); if (!u) { drag = { none: 1, x: ev.clientX, y: ev.clientY }; return }
    ctl.enabled = false; select(u.k);
    drag = { k: u.k, i: u.ix, j: u.iz, pt: onGround(ev), x: ev.clientX, y: ev.clientY, ax: null, moved: false };
    try { ren.domElement.setPointerCapture(ev.pointerId) } catch (e) { }
  }, true);
  el.addEventListener('pointermove', ev => {
    if (!drag || drag.none || !drag.pt) return;
    const pt = onGround(ev); if (!pt) return;
    const dx = pt.x - drag.pt.x, dz = pt.z - drag.pt.z;
    if (!drag.ax) { if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 8) return; drag.ax = Math.abs(dx) >= Math.abs(dz) ? (canX(drag.i) ? 'x' : canZ(drag.j) ? 'z' : 'n') : (canZ(drag.j) ? 'z' : canX(drag.i) ? 'x' : 'n'); drag.v0 = drag.ax === 'x' ? gx[drag.i] : gy[drag.j] }
    if (drag.ax === 'n') return;
    if (place(drag.ax, drag.ax === 'x' ? drag.i : drag.j, drag.v0 + (drag.ax === 'x' ? dx : dz))) drag.moved = true;
    drawLabels(); panel();
  });
  const up = ev => {
    if (!drag) return; const d = drag; drag = null; ctl.enabled = true;
    if (d.none) { if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 6) { ndc(ev); const hit = ray.intersectObjects(grp.children.filter(m => m.isMesh && m.userData.el), false)[0]; if (hit && onEl) { onEl(hit.object.userData.el); return } if (sel) select(null) } return }
    drawLabels();
    if (d.moved && (gx[d.i] !== g.gx[d.i] || gy[d.j] !== g.gy[d.j])) commit();
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  pan.addEventListener('click', ev => { const b = ev.target.closest('[data-e3]'); if (!b || b.tagName === 'INPUT') return; const a = b.dataset.e3;
    if (a === 'close') select(null);
    if (a === 'rem') { const fi = fix.indexOf(sel); if (fi >= 0) fix.splice(fi, 1); rem.push(sel); commit() }
    if (a === 'fix') { fix.push(sel); commit() }
    if (a === 'add') { rem.splice(rem.indexOf(sel), 1); commit() } });
  pan.addEventListener('change', ev => { const t = ev.target; if (!t.dataset.e3 || !sel) return; const [i, j] = sel.split(',').map(Number), ax = t.dataset.e3, k = ax === 'x' ? i : j, arr = ax === 'x' ? gx : gy, v = num(t.value);
    if (!(v > 0) || !place(ax, k, arr[k - 1] + v)) { toast('Medida fora do possível'); panel(); return } commit() });
  const tick = () => { if (!el.isConnected) { pan.remove(); return } if (sel && !drag) drawLabels(); requestAnimationFrame(tick) }; tick();
  if (sel0 && nodes.includes(sel0)) select(sel0);
}

/* ---------- aviso legal ---------- */
const LEGAL = 'Ferramenta de apoio ao pré-dimensionamento e verificação estrutural. Os resultados não substituem o projeto executivo completo e exigem análise, validação e emissão de ART/RRT por profissional legalmente habilitado junto ao sistema CONFEA/CREA.';
const legalHTML = () => `<p class="legal" role="note"><strong>Aviso:</strong> ${LEGAL}</p>`;
const STW = { ok: 'ATENDE', fail: 'NÃO ATENDE', pend: 'PENDENTE', out: 'FORA DO ESCOPO' };
function termos() {
  if (S.termos || $('termos')) return;
  const d = document.createElement('div'); d.id = 'termos'; d.className = 'modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'termos-t');
  d.innerHTML = `<div class="mbox"><h2 id="termos-t">Antes de começar</h2><p>${LEGAL}</p><ul><li>O app segue a ABNT NBR 6118:2023, NBR 6120:2019, NBR 6122:2022, NBR 8681:2003 e NBR 7480:2022, dentro do escopo descrito em Mais → Escopo.</li><li>Casos fora do escopo aparecem como “Fora do escopo”, sem resultado inventado.</li><li>Fundações dependem de sondagem do terreno.</li><li>Quem usa o resultado em obra assume a responsabilidade de validá-lo com profissional habilitado.</li></ul><label class="chk"><input type="checkbox" id="termos-ok"> Li e aceito os termos de uso e a responsabilidade técnica</label><button class="btn pri full" id="termos-btn" disabled>Aceitar e continuar</button></div>`;
  document.body.appendChild(d);
  const ck = $('termos-ok'), bt = $('termos-btn');
  ck.addEventListener('change', () => { bt.disabled = !ck.checked });
  bt.addEventListener('click', () => { S.termos = new Date().toISOString(); save(); d.remove() });
  setTimeout(() => ck.focus(), 50);
}

/* ---------- diagnóstico: uso, semáforo, trava e sugestões ---------- */
const GU = /^(ELU|ELS|Geotecnia|Ancoragem|Ductilidade|Estabilidade)$/, WARN_U = 0.85;
const numsOf = s => (s.match(/-?\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.'));
function util(c) {
  const m = c.t.match(/\s(≤|≥|<|>)\s/); if (!m) return null;
  let L = c.t.slice(0, m.index); const Rr = c.t.slice(m.index + m[0].length).split(/[(;]/)[0];
  const open = (L.match(/\(/g) || []).length - (L.match(/\)/g) || []).length; if (open > 0) L = L.slice(L.lastIndexOf('(') + 1);
  const ln = numsOf(L); if (!ln.length) return null;
  const rseg = Rr.includes('=') ? Rr.slice(Rr.lastIndexOf('=') + 1) : Rr, rn = numsOf(rseg); if (!rn.length) return null;
  const sd = ln[ln.length - 1], rd = rn[0], le = m[1] === '≤' || m[1] === '>', u = le ? sd / rd : rd / sd;
  if (!isFinite(u) || u < 0) return null;
  const un = (rseg.match(/^\s*-?[\d.,]+\s*(kN·m\/m|kN·m|kN\/m|kN|mm|cm²\/m|cm²|cm|kPa|MPa)/) || [])[1] || '';
  return { sd, rd, u, le, un };
}
const semaf = c => { if (c.st !== 'ok') return c.st; const u = util(c); return u && GU.test(c.g) && u.u > WARN_U ? 'warn' : 'ok' };
const worstCls = r => { const ch = (r && r.checks) || []; if (r && (r.status === 'fail' || r.status === 'out')) return r.status; return ch.some(c => semaf(c) === 'warn') ? 'warn' : r && r.status === 'pend' ? 'pend' : 'ok' };
const maxU = r => Math.max(0, ...((r && r.checks) || []).filter(c => GU.test(c.g)).map(c => (util(c) || { u: 0 }).u));
const SVC = { ok: '#1f9d55', warn: '#e0a100', fail: '#d92d20', pend: '#9a6200', out: '#667085' };
const pctU = u => u >= 10 ? '>999' : fmt(u * 100, 0);
const ubar = (u, cls) => `<span class="ub ${cls}" aria-hidden="true"><i style="width:${Math.min(100, u * 100)}%"></i></span>`;
const KIND = [[/^Flexão|^Flexo|^Armadura (positiva|na direção)|^Negativo/, 'Momento fletor'], [/^Estribos|^Biela|^Cisalhamento/, 'Cortante'], [/^Flecha/, 'Flecha (deformação)'], [/fissuras/, 'Fissuração'], [/^Compressão diagonal/, 'Compressão do concreto junto ao pilar'], [/^Compressão/, 'Compressão'], [/^Tensão|^Excentricidade/, 'Tensão no solo'], [/apoio de extremidade|chegam ao apoio/, 'Ancoragem'], [/^Linha neutra/, 'Ductilidade (ruptura com aviso)'], [/^Esbeltez/, 'Esbeltez'], [/^Espaçamento|cabem/, 'Espaçamento das barras'], [/^Armadura mínima|^Armadura máxima|^As = /, 'Quantidade de aço'], [/^Sem sondagem/, 'Sondagem do solo'], [/^Porta-estribos|^Estribo|^Diâmetro do estribo/, 'Estribos']];
const kind = c => (KIND.find(k => k[0].test(c.t)) || [0, c.g])[1];
const ckOf = c => c._k || ckKey(c), ckKey = c => c.g + '|' + c.t.replace(/ [<>≤≥] /, ' ~ ').replace(/ fora do intervalo de /, ' entre ').replace(/-?\d+(?:[.,]\d+)?/g, '#');
const isLocked = r => !!r && (r.status === 'fail' || r.status === 'out');
const STMSG = { fail: 'Reprovado: a verificação foi feita e não passou.', out: 'Fora do escopo: o app não tem o método para este caso.', pend: 'Pendente: falta um dado (por exemplo, a sondagem SPT). Não é reprovação.' };
function diagRow(x) {
  const c = x.c, u = util(c), st = c.st, est = st === 'pend' ? ' (estimado)' : '';
  const nums = u ? `<div class="dgn"><div><small>${GU.test(c.g) ? (u.le ? 'Solicitante' : 'Existente') : 'Valor'}${est}</small><strong>${fmt(u.sd, 2)} ${u.un}</strong></div><div><small>${GU.test(c.g) ? (u.le ? 'Resistente / limite' : 'Necessário') : (u.le ? 'Máximo' : 'Mínimo')}</small><strong>${fmt(u.rd, 2)} ${u.un}</strong></div><div><small>Utilização</small><strong class="c-${st}">${pctU(u.u)}%</strong></div></div>${ubar(u.u, st)}` : '';
  return `<div class="dgi ${st}" data-dgk="${esc(kind(c))}"><div class="dgh"><b>${esc(x.el)}</b><span>${esc(kind(c))}</span>${x.od ? `<button class="btn sm" data-od="${esc(x.el)}">Ver peça</button>` : ''}</div><div class="dgs">${STMSG[st] || ''}</div>${nums}<p class="dgt">${esc(c.t)}</p><p><b>Por que ${st === 'pend' ? 'está pendente' : st === 'out' ? 'está fora do escopo' : 'não passou'}:</b> ${esc(c.causa || '')}</p><p><b>O que fazer:</b> ${esc(c.fazer || '')}</p></div>`;
}
function diagBox(items, fig, title = 'Diagnóstico') {
  if (!items.length && !fig) return '';
  const nF = items.filter(x => x.c.st === 'fail').length, nO = items.filter(x => x.c.st === 'out').length, nP = items.filter(x => x.c.st === 'pend').length, nW = items.filter(x => x.warn).length;
  const sum = [nF && `${nF} reprovada${nF > 1 ? 's' : ''}`, nO && `${nO} fora do escopo`, nP && `${nP} pendente${nP > 1 ? 's' : ''}`, nW && `${nW} perto do limite`].filter(Boolean).join(' · ');
  const hard = items.filter(x => !x.warn), warn = items.filter(x => x.warn);
  return `<div class="card diag" id="diag"><h3>${title}</h3>${sum ? `<p class="muted" style="margin:0 0 8px">${sum}</p>` : ''}${fig || ''}${hard.map(diagRow).join('')}${warn.length ? `<details class="dgw"><summary>Aprovadas, mas perto do limite (${warn.length})</summary>${warn.map(x => { const u = util(x.c); return `<div class="dgwi"><span>${esc(x.el)} · ${esc(kind(x.c))}</span><b class="c-warn">${pctU(u.u)}%</b>${ubar(u.u, 'warn')}<small>${esc(x.c.t)}</small></div>` }).join('')}</details>` : ''}</div>`;
}
const diagItems = (r, el, od) => ((r && r.checks) || []).filter(c => c.st !== 'ok' || semaf(c) === 'warn').map(c => ({ el, c, od, warn: c.st === 'ok' }));
const legendSV = `<div class="svleg"><span><i style="background:${SVC.ok}"></i>com folga (até 85%)</span><span><i style="background:${SVC.warn}"></i>perto do limite (85 a 100%)</span><span><i style="background:${SVC.fail}"></i>não passou (acima de 100%)</span></div>`;
/* viga: zonas por momento, cortante e flecha ao longo do comprimento */
function vigaZonas(r) {
  const e = r.env, L = r.fr.Ltot, xs = r.fr.xs, n = e.x.length, out = [];
  for (let i = 0; i < n; i++) {
    const uMp = e.Mmax[i] > 0 && r.MRd.pos > 0 ? e.Mmax[i] / r.MRd.pos : 0, uMn = e.Mmin[i] < 0 ? (r.MRd.neg > 0 ? -e.Mmin[i] / r.MRd.neg : 0) : 0, uM = Math.max(uMp, uMn);
    const uV = r.est && r.est.VRd3 > 0 ? Math.max(Math.abs(e.Vmax[i]), Math.abs(e.Vmin[i])) / r.est.VRd3 : 0;
    let uF = 0; for (let s = 0; s < xs.length - 1; s++) { const a = xs[s], b = xs[s + 1], f = r.flechas[s]; if (!f || e.x[i] < a - 1e-9 || e.x[i] > b + 1e-9) continue; const t = (e.x[i] - a) / (b - a), mid = f.balanco ? (r.inp.sup[0] === 'l' && s === 0 ? t < 0.5 : t > 0.5) : t > 0.25 && t < 0.75; if (mid) uF = Math.max(uF, f.wt / f.lim) }
    const k = [['Momento fletor', uM], ['Cortante', uV], ['Flecha (deformação)', uF]].sort((a, b) => b[1] - a[1])[0];
    out.push({ x: e.x[i], u: k[1], k: k[0], uM, uV, uF });
  }
  return { pts: out, L };
}
const clsU = u => u > 1.0001 ? 'fail' : u > WARN_U ? 'warn' : 'ok';
function diagViga(r) {
  if (!r.env || !r.fr) return '';
  const W = svgW, { pts, L } = vigaZonas(r), x0 = 22, sx = (W - 44) / L, X = x => x0 + x * sx, yb = 46, bh = 14, e = r.env;
  let s = '';
  for (let i = 0; i < pts.length; i++) { const a = i ? (pts[i - 1].x + pts[i].x) / 2 : 0, b = i < pts.length - 1 ? (pts[i].x + pts[i + 1].x) / 2 : L, c = clsU(pts[i].u); s += `<rect x="${X(a)}" y="${yb}" width="${Math.max(.5, (b - a) * sx)}" height="${bh}" fill="${SVC[c]}"${c !== 'ok' ? ` class="dgz" data-dgo="${esc(pts[i].k)}"` : ''}><title>${esc(pts[i].k)}: ${pctU(pts[i].u)}%</title></rect>` }
  r.fr.xs.forEach((x, i) => { if (r.inp.sup[i] !== 'l') s += `<path d="M${X(x)},${yb + bh} l-7,11 h14 z" fill="var(--mut)"/>` });
  const wmax = Math.max(1e-12, ...e.wqp.map(w => Math.abs(w))), ky = 26 / wmax;
  s += `<polyline points="${e.x.map((x, i) => `${X(x)},${yb + bh / 2 - e.wqp[i] * ky}`).join(' ')}" fill="none" stroke="#0ea5a4" stroke-width="2" stroke-dasharray="5 3"/>`;
  const y0 = 150, mmax = Math.max(1e-9, ...e.Mmax.map(Math.abs), ...e.Mmin.map(Math.abs)), km = 38 / mmax;
  s += `<path d="M${X(e.x[0])},${y0} ${e.x.map((x, i) => `L${X(x)},${y0 + Math.max(0, e.Mmax[i]) * km}`).join(' ')} L${X(e.x[e.x.length - 1])},${y0} z" fill="#ff8a3d33" stroke="var(--acc)"/>`;
  if (Math.min(...e.Mmin) < -0.01) s += `<path d="M${X(e.x[0])},${y0} ${e.x.map((x, i) => `L${X(x)},${y0 + Math.min(0, e.Mmin[i]) * km}`).join(' ')} L${X(e.x[e.x.length - 1])},${y0} z" fill="#3b82c433" stroke="#3b82c4"/>`;
  s += `<line x1="${X(0)}" x2="${X(L)}" y1="${y0}" y2="${y0}" stroke="var(--mut)"/>`;
  const cr = pts.reduce((a, b) => b.u > a.u ? b : a, pts[0]), cc = clsU(cr.u), lx = Math.min(W - 120, Math.max(4, X(cr.x) - 60));
  s += `<line x1="${X(cr.x)}" x2="${X(cr.x)}" y1="${yb - 6}" y2="${y0 + 40}" stroke="${SVC[cc]}" stroke-dasharray="3 2"/><circle cx="${X(cr.x)}" cy="${yb + bh / 2}" r="9" fill="none" stroke="${SVC[cc]}" stroke-width="3"/><text x="${lx}" y="${yb - 12}" style="font-size:11px;font-weight:700" fill="${SVC[cc]}">Ponto crítico: ${esc(cr.k.replace(' (deformação)', ''))} ${pctU(cr.u)}%</text>`;
  s += `<text x="${X(0)}" y="${y0 - 44}" style="font-size:10px" class="mut">deformada (esquemática, ampliada)</text><text x="${X(0)}" y="${y0 + 52}" style="font-size:10px" class="mut">momento fletor (laranja +, azul −)</text>`;
  return `<div class="fig dgfig"><h4>Onde a viga trabalha mais</h4><svg class="dg" viewBox="0 0 ${W} 210" role="img" aria-label="Diagnóstico da viga ao longo do comprimento">${s}</svg>${legendSV}<p class="muted dgnote">A deformação aparece <b>esquemática e ampliada</b>, só para mostrar onde a viga mais desce. Não é simulação de ruptura. Toque num trecho vermelho para ver o diagnóstico.</p></div>`;
}
function diagElem(t, r) {
  if (t === 'viga') return diagViga(r);
  const W = svgW, cl = worstCls(r), col = SVC[cl] || SVC.ok, fails = (r.checks || []).filter(c => c.st === 'fail' || c.st === 'out' || semaf(c) === 'warn');
  let shape = '';
  if (t === 'pilar') shape = `<rect x="${W / 2 - 22}" y="14" width="44" height="150" fill="${col}33" stroke="${col}" stroke-width="3"/>`;
  if (t === 'laje') shape = `<rect x="40" y="20" width="${W - 80}" height="140" fill="${col}33" stroke="${col}" stroke-width="3"/><circle cx="${W / 2}" cy="90" r="10" fill="none" stroke="${col}" stroke-width="3"/>`;
  if (t === 'sapata') shape = `<path d="M${W / 2 - 110},150 h220 v-24 l-80,-36 h-60 l-80,36 z" fill="${col}33" stroke="${col}" stroke-width="3"/><rect x="${W / 2 - 18}" y="30" width="36" height="60" fill="var(--conc)" stroke="var(--mut)"/>`;
  if (!shape) return '';
  return `<div class="fig dgfig"><h4>Estado da peça</h4><svg class="dg" viewBox="0 0 ${W} 175" role="img" aria-label="Estado da peça">${shape}${fails.slice(0, 4).map((c, i) => `<text x="8" y="${18 + i * 15}" style="font-size:11px;font-weight:600" fill="${SVC[semaf(c)]}">${esc(kind(c))} ${util(c) ? pctU(util(c).u) + '%' : ''}</text>`).join('')}</svg>${legendSV}</div>`;
}
/* sugestões testáveis */
let sugList = [];
const FCKS = [20, 25, 30, 35, 40, 45, 50];
function sugCands(t, v) {
  const C = [], add = (txt, why, patch) => C.push({ txt, why, patch }), fck = +(v.fck || S.cfg.fck), nf = FCKS.find(x => x > fck);
  const search = (txtF, why, steps) => { for (const st of steps) { let r2; try { r2 = calcPeca(t, Object.assign({}, v, st)) } catch (e) { r2 = null } if (r2 && !r2.bad && r2.checks && !isLocked(r2)) { add(txtF(st), why, st); return } } };
  if (t === 'viga') {
    const h = num(v.h), b = num(v.b), sp = parseVaos(v.vaos);
    if (v.modo === 'ver') add('Deixar o app escolher a ferragem', 'Mesma seção: o app calcula barras e estribos para os esforços.', { modo: 'dim', opInf: '', opSup: '', opPele: '' });
    add(`Aumentar a altura para ${h + 5} cm${v.modo === 'ver' ? ' (mantendo a ferragem)' : ''}`, 'Viga mais alta resiste mais ao momento e deforma menos.', { h: h + 5, opInf: '', opSup: '', opPele: '' });
    search(st => `Altura de ${st.h} cm com ferragem calculada pelo app`, 'Menor altura (de 5 em 5 cm) que passa em todas as verificações.', [5, 10, 15, 20, 25, 30].map(d => ({ h: h + d, modo: 'dim', opInf: '', opSup: '', opPele: '' })));
    if (b < 25) add(`Alargar a viga para ${b + 5} cm`, 'Mais largura ajuda no cortante e dá espaço para as barras.', { b: b + 5, opInf: '', opSup: '', opPele: '' });
    if (nf) add(`Usar concreto C${nf}`, 'Concreto mais forte ajuda no cortante, na flecha e na compressão.', { fck: String(nf), opInf: '', opSup: '', opPele: '' });
    if (sp.length === 1 && sp[0] >= 3) add('Acrescentar um apoio (pilar) no meio do vão', `Dois vãos de ${fmtF(sp[0] / 2, 2)} m no lugar de um de ${fmtF(sp[0], 2)} m, com ferragem calculada.`, { vaos: `${String(sp[0] / 2).replace('.', ',')}+${String(sp[0] / 2).replace('.', ',')}`, modo: 'dim', opInf: '', opSup: '', opPele: '' });
  }
  if (t === 'pilar') {
    const b = num(v.b), h = num(v.h);
    if (v.modo === 'ver') add('Deixar o app escolher a armadura', 'Mesma seção: o app escolhe barras e estribos.', { modo: 'dim', opPil: '' });
    add(`Aumentar o menor lado para ${Math.min(b, h) + 5} cm${v.modo === 'ver' ? ' (mantendo as barras)' : ''}`, 'Pilar mais grosso fica menos esbelto e resiste mais.', b <= h ? { b: b + 5, opPil: '' } : { h: h + 5, opPil: '' });
    search(st => `Seção ${Math.min(st.b, st.h)} × ${Math.max(st.b, st.h)} cm com armadura calculada`, 'Menor aumento da seção que passa em todas as verificações.', [[5, 0], [5, 10], [10, 10], [10, 20], [15, 20], [20, 30]].map(([a, c]) => b <= h ? { b: b + a, h: h + c, modo: 'dim', opPil: '' } : { h: h + a, b: b + c, modo: 'dim', opPil: '' }));
    if (nf) add(`Usar concreto C${nf}`, 'Concreto mais forte aumenta a capacidade.', { fck: String(nf), opPil: '' });
  }
  if (t === 'laje') {
    const h = num(v.h);
    add(`Aumentar a espessura para ${h + 2} cm`, 'Laje mais grossa deforma menos e resiste mais.', { h: h + 2 });
    search(st => `Espessura de ${st.h} cm`, 'Menor espessura (de 1 em 1 cm) que passa em todas as verificações.', [3, 4, 5, 6, 7, 8].map(d => ({ h: h + d })));
    if (nf) add(`Usar concreto C${nf}`, 'Ajuda na flecha e no cisalhamento.', { fck: String(nf) });
  }
  if (t === 'sapata') {
    if (v.arm) add('Deixar o app escolher a malha', 'Bitola e espaçamento calculados para o momento da sapata.', { arm: null });
    add('Aumentar a base do pilar em 5 × 10 cm', 'Distribui melhor a carga no contorno do pilar.', { a0: num(v.a0) + 5, b0: num(v.b0) + 10 });
    if (nf) add(`Usar concreto C${nf}`, 'Aumenta a resistência à compressão junto ao pilar.', { fck: String(nf) });
  }
  return C;
}
function sugEval(r0, r2) {
  const bad = c => c.st === 'fail' || c.st === 'out', f0 = new Set(r0.checks.filter(bad).map(ckOf));
  const f2 = r2.checks.filter(bad), f2k = new Set(f2.map(ckOf));
  const fixed = r0.checks.filter(c => bad(c) && !f2k.has(ckOf(c)));
  const broke = f2.filter(c => !f0.has(ckOf(c)));
  const still = f2.filter(c => f0.has(ckOf(c)));
  return { fixed, broke, still, ok: !f2.length, better: !f2.length || fixed.length > 0 };
}
const kgOf = r => r && r.pieces ? M.corte(r.pieces).reduce((s, g) => s + g.kg, 0) : 0;
function sugPeca(t, r) {
  sugList = [];
  if (!(r.status === 'fail' || r.status === 'out')) return '';
  const v = S.f[t];
  for (const c of sugCands(t, v)) {
    const v2 = Object.assign({}, v, c.patch); if (c.patch.arm === null) delete v2.arm;
    let r2; try { r2 = calcPeca(t, v2) } catch (e) { r2 = null }
    if (!r2 || r2.bad || !r2.checks) continue;
    const ev = sugEval(r, r2); if (!ev.better) continue;
    sugList.push({ ...c, v2, r2, ev, where: 'peca', t });
  }
  return sugBox();
}
function sugBox(lazy) {
  const tip = '<p class="muted">Se a carga digitada estiver acima da real, corrija a carga: o app não sugere reduzir carga por conta própria.</p>';
  if (!sugList.length) return `<div class="card sugs"><h3>Como melhorar</h3><p>Nenhuma mudança simples resolve sozinha. Reveja a carga e as medidas, ou procure um engenheiro estrutural.</p>${tip}</div>`;
  return `<div class="card sugs"><h3>Como melhorar</h3><p class="muted" style="margin:0 0 8px">Da mais simples e econômica para a mais trabalhosa. “Testar” mostra o antes e depois; nada muda até você confirmar.</p>${sugList.map((x, i) => {
    const ev = x.ev, tag = !ev ? '<span class="tagq">teste para ver o resultado</span>' : ev.ok ? '<span class="tagok">passa em todas as verificações</span>' : `<span class="tagw">resolve ${ev.fixed.length}, ainda falha: ${esc([...new Set(ev.still.concat(ev.broke).map(kind))].join(', '))}</span>`;
    const warn = ev && ev.broke.length ? `<div class="sgwarn">Atenção: esta mudança passa a reprovar ${esc([...new Set(ev.broke.map(kind))].join(', '))}.</div>` : '';
    return `<div class="sg"><div><b>${i + 1}. ${esc(x.txt)}</b><small>${esc(x.why)}</small>${tag}${warn}</div><button class="btn sm" data-sugt="${i}">Testar esta sugestão</button><div class="sgprev" id="sgp-${i}"></div></div>` }).join('')}${tip}</div>`;
}
function sugPreview(i) {
  const x = sugList[i]; if (!x) return;
  if (x.where === 'obra' && !x.r2) { x.r2 = M.obra(x.np); x.r2.inp = x.np; x.ev = sugEval(obraChecks(obraRes), obraChecks(x.r2)) }
  const r0 = x.where === 'obra' ? obraChecks(obraRes) : lastRes, r2 = x.where === 'obra' ? obraChecks(x.r2) : x.r2, ev = x.ev;
  const obra = x.where === 'obra', pick = c => obra ? (c.st === 'fail' || c.st === 'out') : (c.st !== 'ok' || semaf(c) === 'warn');
  const keys = [...new Set([...r0.checks.filter(pick), ...r2.checks.filter(pick)].map(ckOf))];
  const row = k => { const a = r0.checks.find(c => ckOf(c) === k), b = r2.checks.find(c => ckOf(c) === k), cell = c => { if (!c) return '<td>–</td>'; const u = util(c), cl = semaf(c); return `<td class="c-${cl}">${u ? pctU(u.u) + '%' : ''} ${STW[c.st] || ''}</td>` }, c0 = a || b; return `<tr><td>${esc((c0.el ? c0.el + ' · ' : '') + kind(c0))}</td>${cell(a)}${cell(b)}</tr>` };
  const st0 = x.where === 'obra' ? obraRes.status : lastRes.status, st2 = x.where === 'obra' ? x.r2.status : x.r2.status;
  const kg0 = x.where === 'obra' ? kgOf(obraRes) : kgOf(lastRes), kg2 = kgOf(x.r2), c0 = (x.where === 'obra' ? obraRes : lastRes).conc || 0, c2 = x.r2.conc || 0;
  $(`sgp-${i}`).innerHTML = `<div class="prev"><table><thead><tr><th>Verificação</th><th>Antes</th><th>Depois</th></tr></thead><tbody><tr><td><b>Estado geral</b></td><td class="c-${st0}"><b>${ST[st0][1]}</b></td><td class="c-${st2}"><b>${ST[st2][1]}</b></td></tr><tr><td>Verificações reprovadas</td><td>${r0.checks.filter(c => c.st === 'fail' || c.st === 'out').length}</td><td>${r2.checks.filter(c => c.st === 'fail' || c.st === 'out').length}</td></tr>${keys.slice(0, 14).map(row).join('')}<tr><td>Aço</td><td>${fmt(kg0, 1)} kg</td><td>${fmt(kg2, 1)} kg</td></tr><tr><td>Concreto</td><td>${fmtF(c0, 2)} m³</td><td>${fmtF(c2, 2)} m³</td></tr></tbody></table>${ev.broke.length ? `<div class="sgwarn">Atenção: resolve uma coisa mas reprova outra (${esc([...new Set(ev.broke.map(kind))].join(', '))}).</div>` : ''}${!ev.ok ? '<p class="muted">Ainda não passa em tudo. Você pode aplicar e combinar com outra sugestão.</p>' : ''}<div class="row"><button class="btn sm pri" data-suga="${i}">Aplicar esta sugestão</button><button class="btn sm" data-sugc="${i}">Cancelar</button></div></div>`;
}
function sugApply(i) {
  const x = sugList[i]; if (!x) return;
  if (x.where === 'peca') { S.f[x.t] = x.v2; S.armOpen = false; save(); render(); toast('Sugestão aplicada'); return }
  x.apply(); toast('Sugestão aplicada');
}
/* obra: junta as verificações de todas as peças com o nome de cada uma */
function obraEls(o) { return [...(o.casinha ? [[o.casinha.nome, o.casinha.res]] : []), ...(o.balancos || []).map(B => [B.nome, B.res]), [o.semLaje ? 'Cobertura' : 'Lajes', lajeRep(o).res], ...o.cintas.map(v => [v.nome, v.res]), ...o.balds.map(v => [v.nome, v.res]), ...o.pilares.map(P => [P.nome, P.res]), ...o.pilares.map(P => ['S' + P.nome.slice(1), P.sap])] }
function obraChecks(o) { const ch = []; obraEls(o).forEach(([n, r]) => (r.checks || []).forEach(c => ch.push(Object.assign({}, c, { el: n, g: c.g, t: c.t, key: n })))); (o.avisos || []).forEach(a => ch.push({ el: 'Obra', g: 'Escopo', t: a.t, st: a.st })); ch.forEach(c => { c._k = c.el + '|' + ckKey(c) }); return { checks: ch.map(c => Object.assign(c, { g: c.g })), status: o.status } }
function sugObra(o) {
  sugList = [];
  if (!isLocked(o)) return '';
  const v = S.f.obra, g = o.grid, p = o.inp, fck = +(v.fck || S.cfg.fck), nf = FCKS.find(x => x > fck);
  const failManual = obraEls(o).some(([n, r]) => r.manual && r.status === 'fail');
  if (failManual) sugList.push({ where: 'obra', txt: 'Voltar à armadura automática nas peças editadas', why: 'As armaduras digitadas à mão não passaram; o app recalcula as que atendem.', np: Object.assign({}, p, { arm: undefined }), apply: () => { delete S.f.obra.arm; save(); recalcObra(Object.assign({}, obraRes.inp, { arm: undefined }), {}) } });
  if (g.rem.length) sugList.push({ where: 'obra', txt: 'Recolocar os pilares retirados', why: 'Volta a apoiar as vigas que ficaram com vão livre grande.', np: Object.assign({}, p, { gx: g.gx, gy: g.gy, rem: [] }), apply: () => commitMalha({ gx: g.gx.slice(), gy: g.gy.slice(), rem: [] }, { clearArm: false }) });
  const bays = [...g.gx.slice(1).map((x, i) => ['x', i, x - g.gx[i]]), ...g.gy.slice(1).map((y, i) => ['y', i, y - g.gy[i]])].sort((a, b) => b[2] - a[2]), big = bays[0];
  if (g.bx) { const B = bandsOf(g); let bj = -1, ba = -1, bl = 0; B.forEach((A, j) => A.slice(1).forEach((x, a) => { if (x - A[a] > bl) { bl = x - A[a]; bj = j; ba = a } })); if (bl >= 2) { const B2 = B.map(A => A.slice()); B2[bj].splice(ba + 1, 0, +(Math.round((B[bj][ba] + B[bj][ba + 1]) / 2 * 20) / 20).toFixed(3)); sugList.push({ where: 'obra', txt: `Pôr uma parede (viga) no meio do maior vão da faixa ${bj + 1} (${fmtF(bl, 2)} m)`, why: `Divide o vão de ${fmtF(bl, 2)} m em dois de ${fmtF(bl / 2, 2)} m.`, np: Object.assign({}, p, { gx: unionX(B2), bx: B2, arm: undefined }), apply: () => commitMalha({ gy: g.gy.slice(), bx: B2, rem: g.rem.slice(), fix: (g.fix || []).slice() }, { clearArm: true }) }) } }
  else if (big && big[2] >= 2) { const [ax, i, Lb] = big, arr = (ax === 'x' ? g.gx : g.gy).slice(), mid = +(Math.round((arr[i] + arr[i + 1]) / 2 * 20) / 20).toFixed(3), idx = ax === 'x' ? 0 : 1; arr.splice(i + 1, 0, mid); const rem = g.rem.map(k => k.split(',').map(Number)).map(a => { if (a[idx] > i) a[idx]++; return a.join(',') }); const gx = ax === 'x' ? arr : g.gx.slice(), gy = ax === 'y' ? arr : g.gy.slice();
    sugList.push({ where: 'obra', txt: `Acrescentar uma fila de pilares no maior vão (${fmtF(Lb, 2)} m)`, why: `Divide o vão de ${fmtF(Lb, 2)} m em dois de ${fmtF(Lb / 2, 2)} m.`, np: Object.assign({}, p, { gx, gy, rem, arm: undefined }), apply: () => commitMalha({ gx, gy, rem }, { clearArm: true }) }) }
  if (nf) sugList.push({ where: 'obra', txt: `Usar concreto C${nf} na obra toda`, why: 'Ajuda nas vigas, pilares e sapatas.', np: Object.assign({}, p, { fck: nf }), apply: () => { S.f.obra.fck = String(nf); save(); recalcObra(Object.assign({}, obraRes.inp, { fck: nf }), {}) } });
  return sugBox(true);
}
const lockCard = (r, what) => `<div class="lock" role="status"><b>🔒 ${what}</b><span>${r.status === 'out' ? 'Há um caso fora do escopo do app.' : 'Há verificação reprovada.'} Veja o diagnóstico e teste uma sugestão. Libera sozinho quando tudo passar.</span><button class="btn sm" data-godiag="1">Ver diagnóstico</button></div>`;
const exNote = '<p class="exnote">Os valores que aparecem ao abrir são <b>só exemplos</b> para testar o app. Não são recomendação para a sua obra: troque pelos dados reais.</p>';

/* ---------- edição manual de armadura ---------- */
let armCtx = null;
const rangeV = (a, b, st = 1) => { const o = []; for (let v = a; v <= b + 1e-9; v += st) o.push(+v.toFixed(2)); return o };
function armPanel(tipo, r) {
  const sel = (id, lab, arr, cur, f) => { if (!arr.some(v => +v === +cur)) arr = [...arr, +cur].sort((a, b) => a - b); return `<label class="af"><span>${lab}</span><select data-arm="${id}">${arr.map(v => `<option value="${v}"${+v === +cur ? ' selected' : ''}>${f(v)}</option>`).join('')}</select></label>` };
  const ph = v => `Ø ${phiTxt(v)}`, nn = v => `${v} barra${v > 1 ? 's' : ''}`, cm = v => `c/ ${fmtF(v, v % 1 ? 1 : 0)} cm`;
  let h = '';
  if (tipo === 'viga') {
    const neg = !r.sup.porta, porta = r.sup.porta ? r.sup.phi : (r.inp.ver && r.inp.modo === 'ver' && r.inp.ver.phiPorta) || r.inp.phiPorta || 8;
    h += `<div class="afh">Positiva (barras de baixo)</div>` + sel('nInf', 'Quantidade', rangeV(2, 12), r.inf.n, nn) + sel('phiInf', 'Bitola', [6.3, 8, 10, 12.5, 16, 20, 25], r.inf.phi, ph);
    if (neg) h += `<div class="afh">Negativa (barras de cima nos apoios)</div>` + sel('nSup', 'Quantidade', rangeV(2, 12), r.sup.n, nn) + sel('phiSup', 'Bitola', [6.3, 8, 10, 12.5, 16, 20, 25], r.sup.phi, ph);
    h += `<div class="afh">Porta-estribos (2 barras em cima)</div>` + sel('phiPorta', 'Bitola', [5, 6.3, 8, 10, 12.5], porta, ph);
    h += `<div class="afh">Estribos</div>` + sel('phit', 'Bitola', [5, 6.3, 8, 10], r.est.phit, ph) + sel('s', 'Espaçamento', rangeV(5, 30), r.est.s, cm);
    if (r.peleReq) { const pl = r.pele || { n: 0, phi: 8 }; h += `<div class="afh">Armadura de pele (cada face)</div>` + sel('peleN', 'Quantidade', rangeV(0, 12), pl.n, v => v ? nn(v) : 'nenhuma (não recomendado)') + sel('pelePhi', 'Bitola', [5, 6.3, 8, 10, 12.5], pl.phi, ph) + `<p class="afw">Obrigatória para h > 60 cm (NBR 6118, 17.3.5.2.3): pelo menos ${fmtF(r.peleReq.As, 2)} cm² por face, espaçamento até ${fmtF(r.peleReq.smax, 1)} cm. Retirar ou reduzir deixa a alma da viga sujeita a fissuras.</p>` }
  }
  if (tipo === 'pilar') {
    h += `<div class="afh">Barras verticais</div>` + sel('n', 'Quantidade', [4, 6, 8, 10, 12, 14, 16, 18, 20], r.arm.n, nn) + sel('phi', 'Bitola', [10, 12.5, 16, 20, 25], r.arm.phi, ph);
    h += `<div class="afh">Estribos</div>` + sel('phit', 'Bitola', [5, 6.3, 8, 10], r.est.phit, ph) + sel('s', 'Espaçamento', rangeV(5, 20), r.est.s, cm);
  }
  if (tipo === 'sapata') {
    const sa = Math.round(r.arm.ax.sPed || r.arm.ax.s), sb = Math.round(r.arm.by.sPed || r.arm.by.s);
    h += `<div class="afh">Malha na direção A (${fmt(r.dim.A * 100, 0)} cm)</div>` + sel('phiA', 'Bitola', [8, 10, 12.5, 16, 20], r.arm.ax.phi, ph) + sel('sA', 'Espaçamento', rangeV(10, 20, 2.5), sa, cm);
    h += `<div class="afh">Malha na direção B (${fmt(r.dim.B * 100, 0)} cm)</div>` + sel('phiB', 'Bitola', [8, 10, 12.5, 16, 20], r.arm.by.phi, ph) + sel('sB', 'Espaçamento', rangeV(10, 20, 2.5), sb, cm);
  }
  return `<div class="armp" role="group" aria-label="Editar armadura"><div class="afg">${h}</div><p class="muted" style="margin:6px 0">Cada mudança refaz na hora as verificações (ELU, cortante, flecha, fissuras e ancoragem), a lista de compra e o plano de corte.</p><div class="row"><button class="btn sm" data-armauto="1">Voltar ao cálculo automático</button><button class="btn sm" data-armclose="1">Fechar</button></div></div>`;
}
function armRead() {
  const o = {}; document.querySelectorAll('#armp [data-arm]').forEach(x => { o[x.dataset.arm] = +x.value });
  if (armCtx && armCtx.tipo === 'viga') { if (!('nSup' in o)) { o.nSup = 2; o.phiSup = o.phiPorta } }
  return o;
}
function armApply(auto) {
  if (!armCtx) return;
  const o = auto ? null : armRead(), y = scrollY;
  if (armCtx.where === 'peca') {
    const t = armCtx.tipo, v = S.f[t];
    if (t === 'viga') { if (auto) Object.assign(v, { modo: 'dim', peleN: '' }); else Object.assign(v, { modo: 'ver', nInf: o.nInf, phiInf: o.phiInf, nSup: o.nSup, phiSup: o.phiSup, phiPorta: o.phiPorta, phit: o.phit, s: o.s, peleN: 'peleN' in o ? o.peleN : '', pelePhi: o.pelePhi || 8 }) }
    if (t === 'pilar') { if (auto) v.modo = 'dim'; else Object.assign(v, { modo: 'ver', n: o.n, phi: o.phi, phitP: o.phit, sP: o.s }) }
    if (t === 'sapata') { if (auto) delete v.arm; else v.arm = o }
    if (auto) S.armOpen = false;
    save(); render(); scrollTo(0, y);
  } else {
    const v = S.f.obra; v.arm = v.arm || {};
    if (auto) { delete v.arm[armCtx.key]; S.armOpen = false } else v.arm[armCtx.key] = armCtx.tipo === 'pilar' ? { n: o.n, phi: o.phi, phit: o.phit, s: o.s } : o;
    v.armSig = gridSig(obraRes.inp, obraRes.grid); save();
    const nome = armCtx.nome; recalcObra(Object.assign({}, obraRes.inp, { arm: v.arm }), {}); openOd(nome); scrollTo(0, y);
  }
  toast(auto ? 'Cálculo automático' : 'Armadura aplicada');
}
const armBar = (manual) => `<div class="row no-print armbar"><button class="btn sm" data-armedit="1" aria-expanded="${!!S.armOpen}">${S.armOpen ? 'Fechar edição' : 'Editar armadura'}</button>${manual ? '<span class="tag">Armadura manual</span>' : ''}</div>`;

/* ---------- memorial de cálculo (impressão / PDF) ---------- */
const TIPN = { viga: 'Viga', pilar: 'Pilar', laje: 'Laje maciça', sapata: 'Sapata isolada', obra: 'Obra completa' };
function inpRows(tipo, p) {
  const f = (v, d = 2) => fmtF(v, d), sup = { a: 'apoio', e: 'engaste', l: 'livre' }, R = [];
  if (tipo === 'viga') { R.push(['Vãos', p.spans.map(x => f(x)).join(' + ') + ' m'], ['Apoios', p.sup.map(x => sup[x]).join(' · ')], ['Seção (b × h)', `${p.b} × ${p.h} cm`], ['Carga permanente adicional g', `${f(p.gAdd[0])} kN/m (+ peso próprio)`], ['Carga variável q', `${f(p.q[0])} kN/m`], ...(p.P && p.P.length ? [['Carga concentrada', `x = ${f(p.P[0].x)} m · G = ${f(p.P[0].Pg)} kN · Q = ${f(p.P[0].Pq)} kN`]] : []), ['Modo', p.modo === 'ver' ? 'verificação de armadura existente' : 'dimensionamento'], ['Cortante', p.modelo === 'II' ? `modelo II, θ = ${p.theta}°` : 'modelo I, θ = 45°'], ['ψ1 / ψ2', `${p.psi1} / ${p.psi2}`]) }
  if (tipo === 'pilar') R.push(['Seção (b × h)', `${p.b} × ${p.h} cm`], ['Comprimento de flambagem ℓe', `${f(p.le)} m`], ['Nk', `${f(p.Nk, 1)} kN`], ['Momentos (topo/base)', `x: ${f(p.Mxa || 0, 1)} / ${f(p.Mxb || 0, 1)} · y: ${f(p.Mya || 0, 1)} / ${f(p.Myb || 0, 1)} kN·m`], ['Modo', p.modo === 'ver' ? 'verificação' : 'dimensionamento']);
  if (tipo === 'laje') R.push(['Tipo', p.balanco ? 'balanço' : 'apoiada no contorno'], ['Vãos', `${f(p.lx)} × ${f(p.ly)} m`], ['Espessura', `${p.h} cm`], ['Bordas (baixo, dir., cima, esq.)', p.bord.map(x => sup[x]).join(' · ')], ['Uso (NBR 6120)', (M.USOS.find(u => u.id === p.uso) || {}).nome || p.uso], ['Revestimento + outras', `${f(p.g)} + ${f(p.gExtra || 0)} kN/m²`]);
  if (tipo === 'sapata') R.push(['Pilar', `${p.a0} × ${p.b0} cm, barras Ø ${phiTxt(p.phiPilar)}`], ['Nk / Mk', `${f(p.Nk, 1)} kN / ${f(p.Mk || 0, 1)} kN·m`], ['Tensão admissível', p.sigma ? `${p.sigma} kPa (sondagem)` : `sem sondagem (estimativa ${p.sigmaEst || 100} kPa${p.soloNome ? ', solo ' + p.soloNome.toLowerCase() : ''})`], ['Profundidade', `${f(p.Df)} m`]);
  if (tipo === 'obra') { const t = M.TIPOLOGIAS.find(x => x.id === p.tipologia) || M.TIPOLOGIAS[0]; R.push(['Tipologia', t.nome], ['Medidas', `${f(p.X)} × ${f(p.Y)} m · pé-direito ${f(p.pd)} m`], ['Uso da laje (NBR 6120)', (M.USOS.find(u => u.id === p.uso) || {}).nome || p.uso], ['Revestimento / parede', `${f(p.revest)} kN/m² · ${f(p.parede)} kN/m²`], ['Solo', p.sigma ? `${p.sigma} kPa (sondagem)` : `sem sondagem · estimativa ${p.sigmaEst || 100} kPa${p.soloNome ? ' (solo ' + p.soloNome.toLowerCase() + ')' : ''}`], ['Profundidade das sapatas', `${f(p.Df)} m`]) }
  R.push(['Concreto', `C${p.fck} (fcd = ${fmtF(M.mat(p.fck).fcd * 10, 2)} MPa${p.fck > 40 ? ', com ηc' : ''})`], ['Aço', 'CA-50 (fyd = 434,8 MPa) e CA-60 nos estribos de 5 mm'], ['Agressividade / cobrimento', `${M.CAA[p.caa].nome}${p.c ? ` · c = ${p.c} cm` : ' · cobrimento da tab. 7.2'}`], ['Coeficientes', 'γc = 1,4 · γs = 1,15 · γf = 1,4 (1,0 favorável) · combinações da NBR 8681']);
  return R;
}
function keyRows(tipo, r) {
  const f = (v, d = 2) => fmtF(v, d);
  if (tipo === 'viga') { const R = [['Md+ / Md−', `${f(r.Md.pos)} / ${f(r.Md.neg)} kN·m`], ['Vd', `${f(r.Md.V)} kN`], ['Altura útil d', `${f(r.d, 1)} cm`]]; if (r.flex) R.push(['Linha neutra x / x/d', `${Number.isFinite(r.flex.pos.x) ? f(r.flex.pos.x, 1) : '∞'} cm / ${Number.isFinite(r.flex.pos.xd) ? f(r.flex.pos.xd, 3) : '–'} (domínio ${M.dominio(r.flex.pos.xd)})`], ['As,calc (baixo)', `${Number.isFinite(r.flex.AsReqPos) ? f(r.flex.AsReqPos) : '∞'} cm²`]); R.push(['As,ef (baixo)', `${r.inf.n} Ø ${phiTxt(r.inf.phi)} = ${f(r.inf.As)} cm² (ρ = ${f(100 * r.inf.As / (r.inp.b * r.inp.h), 3)}%)`], ['As,ef (cima)', `${r.sup.n} Ø ${phiTxt(r.sup.phi)} = ${f(r.sup.As)} cm²`], ['MRd+ / MRd−', `${f(r.MRd.pos, 1)} / ${f(r.MRd.neg, 1)} kN·m`], ['Estribos', `Ø ${phiTxt(r.est.phit)} c/ ${r.est.s} cm · VRd2 = ${f(r.est.VRd2, 1)} kN · VRd3 = ${f(r.est.VRd3, 1)} kN`], ['Decalagem aℓ', `${f(r.est.al, 1)} cm`], ['Flecha máxima', `${f(Math.max(...r.flechas.map(x => x.wt)), 1)} mm (limite ${f(Math.min(...r.flechas.map(x => x.lim)), 1)} mm)`], ['Fissura wk', `${f(r.wk)} mm`]); return R }
  if (tipo === 'pilar') return [['Nd', `${f(r.Nd, 1)} kN (γn = ${f(r.gn)})`], ['λx / λy', `${f(r.dx.lam, 1)} / ${f(r.dy.lam, 1)}`], ['Md,tot x / y', `${f(r.dx.Mtot / 100)} / ${f(r.dy.Mtot / 100)} kN·m`], ...(r.arm ? [['Armadura', `${r.arm.n} Ø ${phiTxt(r.arm.phi)} = ${f(r.arm.As)} cm² (ρ = ${f(100 * r.arm.As / (r.inp.b * r.inp.h))}%)`], ['MRd x / y', `${f(r.arm.cp.MRx / 100)} / ${f(r.arm.cp.MRy / 100)} kN·m`], ['Estribos', `Ø ${phiTxt(r.est.phit)} c/ ${r.est.s} cm`]] : [])];
  if (tipo === 'laje') return r.inp.balanco ? [['pd', `${f(r.cargas.qd)} kN/m²`], ['Md engaste', `${f(r.Md.neg[3])} kN·m/m`], ['Negativo', `Ø ${phiTxt(r.arm.neg[3].phi)} c/ ${r.arm.neg[3].s} cm`], ['Flecha', `${f(r.flecha.wt, 1)} mm (limite ${f(r.flecha.lim, 1)})`]] : [['pd', `${f(r.cargas.qd)} kN/m²`], ['mx / my', `${f(r.Md.mx)} / ${f(r.Md.my)} kN·m/m`], ['Armadura x', `Ø ${phiTxt(r.arm.x.phi)} c/ ${r.arm.x.s} cm (${f(r.arm.x.Aef)} ≥ ${f(r.arm.x.Areq)} cm²/m)`], ['Armadura y', `Ø ${phiTxt(r.arm.y.phi)} c/ ${r.arm.y.s} cm (${f(r.arm.y.Aef)} ≥ ${f(r.arm.y.Areq)} cm²/m)`], ['Flecha', `${f(r.flecha.wt, 1)} mm (limite ${f(r.flecha.lim, 1)})`]];
  if (tipo === 'sapata') return [['Carga no solo', `${f(r.dim.N, 1)} kN`], ['Dimensões', `${f(r.dim.A * 100, 0)} × ${f(r.dim.B * 100, 0)} cm · h = ${f(r.dim.h * 100, 0)} cm · h0 = ${f(r.dim.h0 * 100, 0)} cm`], ['Tensão média / máxima', `${f(r.dim.sm, 0)} / ${f(r.dim.smax, 0)} kPa`], ['Malha A', `${r.arm.ax.n} Ø ${phiTxt(r.arm.ax.phi)} c/ ${f(r.arm.ax.s, 0)} cm`], ['Malha B', `${r.arm.by.n} Ø ${phiTxt(r.arm.by.phi)} c/ ${f(r.arm.by.s, 0)} cm`]];
  return [];
}
const tbl = rows => `<table class="mt"><tbody>${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('')}</tbody></table>`;
const chkTbl = ch => `<table class="mt mck"><thead><tr><th>Grupo</th><th>Verificação</th><th>Resultado</th></tr></thead><tbody>${ch.map(c => `<tr class="${c.st}"><td>${esc(c.g)}</td><td>${esc(c.t)}${c.v ? ` <em>(${esc(c.v)})</em>` : ''}${c.causa ? `<div class="jus"><b>Justificativa:</b> ${esc(c.causa)} <b>Correção:</b> ${esc(c.fazer)}</div>` : ''}</td><td><b>${STW[c.st]}</b></td></tr>`).join('')}</tbody></table>`;
function steelRows(pcs) { const g = M.corte(pcs || []); const kg = t => g.filter(x => t ? x.d <= 5 : x.d > 5).reduce((s, x) => s + x.kg, 0); return [['Aço CA-50', `${fmt(kg(false), 1)} kg`], ['Aço CA-60', `${fmt(kg(true), 1)} kg`], ...g.map(x => [`Ø ${phiTxt(x.d)}`, `${x.bars} barra(s) de 12 m · ${fmt(x.kg, 1)} kg (aproveitamento ${fmt(100 * x.kgUsed / Math.max(x.kg, 1e-9), 0)}%)`])] }
function memorialDoc(tipo, r, nome) {
  const hoje = new Date().toLocaleDateString('pt-BR'), obra = tipo === 'obra' ? (S.f.obra.nome || 'Obra') : (S.obraNome || 'Minha obra');
  const tip = (M.TIPOLOGIAS.find(t => t.id === (tipo === 'obra' ? r.inp.tipologia : S.f.obra.tipologia)) || {}).nome || '–';
  let h = `<header class="mh"><div><b>MEMORIAL DE CÁLCULO ESTRUTURAL</b><span>Calculadora Estrutural APEX · motor ${M.VERSION}</span></div><div>${hoje}</div></header>`;
  h += tbl([['Obra / área', obra], ['Tipologia', tip], ['Peça', `${TIPN[tipo]}${nome ? ' · ' + nome : ''}`], ['Normas', 'ABNT NBR 6118:2023 · NBR 6120:2019 · NBR 6122:2022 · NBR 8681:2003 · NBR 7480:2022'], ['Responsável técnico', S.cfg.resp || '______________________________'], ['Registro CREA/CAU', S.cfg.crea || '______________'], ['Situação geral', `${STW[r.status]} (${ST[r.status][1]})`]]);
  h += `<h2>1. Dados de entrada</h2>` + tbl(inpRows(tipo, r.inp));
  if (tipo !== 'obra') {
    h += `<h2>2. Esforços e dimensionamento</h2>` + tbl(keyRows(tipo, r));
    h += `<h2>3. Passo a passo</h2><ol class="memo">${r.memo.filter(Boolean).map(m => `<li>${esc(m)}</li>`).join('')}</ol>`;
    h += `<h2>4. Verificações</h2>` + chkTbl(r.checks);
  } else {
    const els = [...(r.balancos || []).map(B => [B.nome + (B.h ? ` (h = ${B.h} cm)` : ''), B.res]), ...[lajeRep(r)].map(L => [r.semLaje ? 'Cobertura sem laje' : 'Lajes (h = ' + r.hLaje + ' cm)', L.res]), ...r.cintas.map(v => [`${v.nome} ${v.b}×${v.h}`, v.res]), ...r.balds.map(v => [`${v.nome} ${v.b}×${v.h}`, v.res]), ...r.pilares.map(P => [`${P.nome} ${P.b}×${P.h} · Nk ${fmt(P.Nk, 1)} kN`, P.res]), ...r.pilares.map(P => [`S${P.nome.slice(1)} ${fmt(P.sap.dim.A * 100, 0)}×${fmt(P.sap.dim.B * 100, 0)}×${fmt(P.sap.dim.h * 100, 0)}`, P.sap])];
    h += `<h2>2. Malha de pilares</h2>` + tbl([...(r.grid.bx ? r.grid.bx.map((a, j) => [`Paredes em x, faixa ${j + 1} (m)`, a.map(x => fmtF(x, 2)).join(' · ')]).reverse() : [['Filas em x (m)', r.grid.gx.map(x => fmtF(x, 2)).join(' · ')]]), ...(r.cob ? [['Cobertura', `${r.cob.nome} · +${fmtF(r.cob.g, 2)} kN/m²`]] : []), ...(r.caixa ? [["Caixa d'água", `${r.caixa.L} L (${fmtF(r.caixa.W, 1)} kN) sobre L${r.caixa.laje + 1}`]] : []), ...(r.casinha ? [["Casinha da caixa", `sobre L${r.casinha.laje + 1} · paredes de ${fmtF(r.casinha.h, 2)} m · ${fmtF(r.casinha.eg, 2)} kN/m (g) + ${fmtF(r.casinha.eq, 2)} kN/m (q) nas 4 cintas`]] : []), ...(r.inp.platibanda ? [['Platibanda', `${fmtF(r.inp.platibanda, 2)} m · ${fmtF(r.inp.platibanda * r.inp.parede, 2)} kN/m nas bordas`]] : []), ...(r.balancos || []).map(B => [B.nome, B.tipo === 'beiral' ? `${fmtF(B.b, 2)} m · ${fmtF(B.eg, 2)} kN/m (g) + ${fmtF(B.eq, 2)} kN/m (q) na cinta da borda` : `${fmtF(B.b, 2)} × ${fmtF(B.Lc, 2)} m · ${fmtF(B.eg, 2)} kN/m (g) + ${fmtF(B.eq, 2)} kN/m (q) na cinta da borda`]), ...(S.f.obra.com && S.f.obra.com.on && r.inp.com ? S.f.obra.com.L.map((l, j) => [`Cômodos, linha ${j + 1}${j === 0 ? ' (frente)' : ''}`, l.c.map(c => `${c.n} ${String(c.w).replace('.', ',')} m${c.sub ? ` (atrás: ${c.sub.n} com ${String(c.sub.p).replace('.', ',')} m de fundo, parede divisória)` : ''}`).join(' · ') + ` · profundidade ${String(l.p).replace('.', ',')} m`]) : []), ['Filas em y (m)', r.grid.gy.map(x => fmtF(x, 2)).join(' · ')], ['Pilares retirados (vão livre)', r.grid.rem.length ? `${r.grid.rem.length} · maior vão livre ${fmtF(r.vaoLivreMax, 2)} m` : 'nenhum']]);
    if (r.avisos && r.avisos.length) h += `<ul>${r.avisos.map(a => `<li><b>${STW[a.st]}:</b> ${esc(a.t)}</li>`).join('')}</ul>`;
    h += `<h2>3. Elementos</h2><table class="mt mck"><thead><tr><th>Elemento</th><th>Resultado</th><th>Pontos que não atendem</th></tr></thead><tbody>${els.map(([n, x]) => `<tr class="${x.status}"><td>${esc(n)}</td><td><b>${STW[x.status]}</b></td><td>${(x.checks || []).filter(c => c.st !== 'ok').map(c => esc(c.t) + (c.fazer ? ` — <i>${esc(c.fazer)}</i>` : '')).join('<br>') || '–'}</td></tr>`).join('')}</tbody></table>`;
    h += `<h2>4. Verificações detalhadas da cinta mais solicitada</h2>`; const vmax = r.cintas.reduce((a, v) => v.res.Md && (!a || v.res.Md.pos > a.res.Md.pos) ? v : a, null); if (vmax) h += `<p>${esc(vmax.nome)}</p>` + tbl(keyRows('viga', vmax.res)) + chkTbl(vmax.res.checks);
  }
  h += `<h2>5. Materiais</h2>` + tbl([['Concreto estrutural', `${fmtF(r.conc, 3)} m³`], ...(r.magro ? [['Concreto magro', `${fmtF(r.magro, 3)} m³`]] : []), ['Fôrma', `${fmtF(r.forma, 2)} m²`], ...steelRows(r.pieces)]);
  h += `<div class="sign"><div>______________________________________<br>${esc(S.cfg.resp || 'Responsável técnico')}<br>${esc(S.cfg.crea ? 'CREA/CAU ' + S.cfg.crea : 'CREA/CAU nº')} · ART/RRT nº __________</div></div>`;
  h += `<footer class="mf">${LEGAL}</footer>`;
  return h;
}
/* ---------- prancha técnica (folha de armação para impressão / PDF) ---------- */
function quadroFerros(pcs, pre) {
  let n = 0, tot = {};
  const rows = (pcs || []).map(p => { n++; const lt = p.len * p.qty, kg = lt * M.kgm(p.d); tot[p.d] = (tot[p.d] || 0) + lt; return `<tr><td><b>${pre || 'N'}${n}</b></td><td>${esc(p.nm)}</td><td class="n">${phiTxt(p.d)}</td><td class="n">${fmt(p.qty, 0)}</td><td class="n">${fmt(p.len * 100, 0)}</td><td class="n">${fmtF(lt, 2)}</td><td class="n">${fmtF(kg, 1)}</td></tr>` }).join('');
  const g = M.corte(pcs || []), kgT = Object.keys(tot).reduce((t, d) => t + tot[d] * M.kgm(+d), 0);
  const res = Object.keys(tot).map(Number).sort((a, b) => a - b).map(d => { const gg = g.find(x => x.d === d) || { bars: 0 }; return `<tr><td>Ø ${phiTxt(d)} ${d <= 5 ? 'CA-60' : 'CA-50'}</td><td class="n">${fmtF(tot[d], 1)} m</td><td class="n">${fmtF(tot[d] * M.kgm(d), 1)} kg</td><td class="n">${fmtF(tot[d] * M.kgm(d) * 1.1, 1)} kg</td><td class="n">${gg.bars}</td></tr>` }).join('');
  return `<table class="mt qf"><thead><tr><th>N</th><th>Posição</th><th>Ø (mm)</th><th>Qtd.</th><th>Compr. unit. (cm)</th><th>Compr. total (m)</th><th>Peso (kg)</th></tr></thead><tbody>${rows}</tbody></table>
  <table class="mt qf"><thead><tr><th>Resumo do aço</th><th>Comprimento</th><th>Peso</th><th>Peso + 10% (perdas)</th><th>Barras de 12 m</th></tr></thead><tbody>${res}<tr><th>Total</th><td></td><td class="n"><b>${fmtF(kgT, 1)} kg</b></td><td class="n"><b>${fmtF(kgT * 1.1, 1)} kg</b></td><td></td></tr></tbody></table>`;
}
function carimbo(tit, peca, folha, nf) {
  const hoje = new Date().toLocaleDateString('pt-BR');
  return `<table class="carimbo"><tbody><tr><td rowspan="2" class="cb-t"><b>${esc(tit)}</b><span>${esc(peca)}</span></td><td><small>Obra</small>${esc(S.f.obra.nome || S.obraNome || 'Minha obra')}</td><td><small>Data</small>${hoje}</td><td><small>Folha</small>${String(folha).padStart(2, '0')}/${String(nf).padStart(2, '0')}</td></tr><tr><td><small>Responsável técnico</small>${esc(S.cfg.resp || '________________________')}</td><td><small>CREA/CAU</small>${esc(S.cfg.crea || '__________')}</td><td><small>Escala</small>sem escala · cotas em cm</td></tr><tr><td colspan="4" class="cb-n">APEX · motor ${M.VERSION} · NBR 6118:2023, 6120:2019, 6122:2022, 7480:2022. Documento de apoio: confira as medidas na obra e só execute com projeto e ART/RRT de profissional habilitado.</td></tr></tbody></table>`;
}
function notasGerais(p, extra) {
  const c = p.c || (M.CAA[p.caa] || {}).vp;
  return `<div class="pnotas"><b>Notas</b><ol><li>Concreto C${p.fck} (fck ${p.fck} MPa)${p.caa !== undefined && M.CAA[p.caa] ? `, ${esc(M.CAA[p.caa].nome)}` : ''}; aço CA-50 e CA-60 (Ø 5 mm), NBR 7480.</li><li>Cobrimento nominal ${c ? fmtF(c, 1) + ' cm' : 'da tabela 7.2 da NBR 6118'}: use espaçadores (pastilhas) e não encoste o aço na fôrma.</li><li>Comprimentos em cm, já com ganchos e ancoragens. Dobre a frio, sem aquecer.</li><li>Vibre o concreto e faça a cura úmida por pelo menos 7 dias (NBR 14931).</li>${extra || ''}<li><b>Estudo de apoio: não executar sem conferência e assinatura (ART/RRT) de profissional habilitado.</b>${p.sigma ? '' : ' Fundação sem sondagem: dimensões das sapatas estimadas.'}</li></ol></div>`;
}
function pecaSpec(tipo, r) {
  const f = (v, d = 2) => fmtF(v, d), p = r.inp, L = [];
  if (tipo === 'viga') { L.push(['Seção de concreto', `${p.b} × ${p.h} cm (largura × altura)`], ['Vãos', p.spans.map(x => f(x)).join(' + ') + ' m'], ['Barras de baixo', `${r.inf.n} Ø ${phiTxt(r.inf.phi)}${r.inf.layers > 1 ? ` em ${r.inf.layers} camadas` : ''}`], [r.sup.porta ? 'Porta-estribos' : 'Barras de cima (apoios)', `${r.sup.n} Ø ${phiTxt(r.sup.phi)}`], ['Estribos', `Ø ${phiTxt(r.est.phit)} c/ ${r.est.s} cm`]); if (r.pele) L.push(['Armadura de pele', `${r.pele.n} Ø ${phiTxt(r.pele.phi)} por face`]) }
  if (tipo === 'pilar' && r.arm) L.push(['Seção de concreto', `${p.b} × ${p.h} cm`], ['Altura (ℓe)', `${f(p.le)} m`], ['Barras verticais', `${r.arm.n} Ø ${phiTxt(r.arm.phi)}`], ['Estribos', `Ø ${phiTxt(r.est.phit)} c/ ${r.est.s} cm`], ['Carga (Nk)', `${f(p.Nk, 1)} kN`]);
  if (tipo === 'laje') { L.push(['Vãos', `${f(p.lx)} × ${f(p.ly)} m`], ['Espessura', `${p.h} cm`]); if (r.arm.x && !p.balanco) L.push(['Positivo em x', `Ø ${phiTxt(r.arm.x.phi)} c/ ${r.arm.x.s} cm`], ['Positivo em y', `Ø ${phiTxt(r.arm.y.phi)} c/ ${r.arm.y.s} cm`]); r.arm.neg.forEach((a, e) => { if (a) L.push([`Negativo ${['borda de baixo', 'borda da direita', 'borda de cima', 'borda da esquerda'][e]}`, `Ø ${phiTxt(a.phi)} c/ ${a.s} cm`]) }) }
  if (tipo === 'sapata') L.push(['Base (A × B)', `${f(r.dim.A * 100, 0)} × ${f(r.dim.B * 100, 0)} cm`], ['Altura / borda', `${f(r.dim.h * 100, 0)} cm / ${f(r.dim.h0 * 100, 0)} cm`], ['Pilar', `${p.a0} × ${p.b0} cm`], ['Malha direção A', `${r.arm.ax.n} Ø ${phiTxt(r.arm.ax.phi)} c/ ${f(r.arm.ax.sPed || r.arm.ax.s, 1)} cm`], ['Malha direção B', `${r.arm.by.n} Ø ${phiTxt(r.arm.by.phi)} c/ ${f(r.arm.by.sPed || r.arm.by.s, 1)} cm`], ['Tensão no solo', `${f(r.dim.sm, 0)} kPa`]);
  L.push(['Concreto', `${f(r.conc, 3)} m³`], ['Fôrma', `${f(r.forma, 2)} m²`]);
  return L;
}
function pranchaDoc(tipo, r, nome) {
  if (tipo !== 'obra') {
    let figs = '';
    if (tipo === 'viga') figs = elevViga(r) + `<div class="pfr">${secViga(r)}${estriboSVG(r.estribo, r.est.phit)}</div>`;
    if (tipo === 'pilar') figs = `<div class="pfr">${secPilar(r)}${estriboSVG(r.estribo, r.est.phit)}</div>`;
    if (tipo === 'laje') figs = plantaLaje(r);
    if (tipo === 'sapata') figs = sapataSVG(r);
    const nm0 = nome || TIPN[tipo], nm = nm0.toLowerCase().startsWith(TIPN[tipo].split(' ')[0].toLowerCase()) ? nm0 : TIPN[tipo] + ' · ' + nm0;
    return `<section class="folha"><div class="pgrid"><div class="pfig">${figs}${notasGerais(r.inp)}</div><div class="pside"><h3>${esc(nm)}</h3>${tbl(pecaSpec(tipo, r))}<h3>Quadro de ferros</h3>${quadroFerros(r.pieces)}</div></div>${carimbo('PRANCHA DE ARMAÇÃO', nm, 1, 1)}</section>`;
  }
  const o = r, f = (v, d = 2) => fmtF(v, d), P = planInner(o, { gy: o.grid.gy }, null);
  const vRow = v => { const x = v.res; if (!x || x.err) return `<tr><td>${esc(v.nome)}</td><td colspan="5">não calculada</td></tr>`; return `<tr><td><b>${esc(v.nome)}</b></td><td class="n">${v.b} × ${v.h}</td><td class="n">${x.inp.spans.map(s => f(s)).join(' + ')}</td><td>${x.inf.n} Ø ${phiTxt(x.inf.phi)}</td><td>${x.sup.n} Ø ${phiTxt(x.sup.phi)}${x.sup.porta ? ' (porta-estr.)' : ''}</td><td>Ø ${phiTxt(x.est.phit)} c/ ${x.est.s}${x.pele ? ` · pele ${x.pele.n} Ø ${phiTxt(x.pele.phi)}/face` : ''}</td></tr>` };
  const vHead = '<thead><tr><th>Viga</th><th>b × h (cm)</th><th>Vãos (m)</th><th>Embaixo</th><th>Em cima</th><th>Estribos (cm)</th></tr></thead>';
  const pil = `<table class="mt qf"><thead><tr><th>Pilar</th><th>b × h (cm)</th><th>Nk (kN)</th><th>Barras</th><th>Estribos (cm)</th><th>Sapata A × B × h (cm)</th><th>Malha A</th><th>Malha B</th></tr></thead><tbody>${o.pilares.map(Pp => { const a = Pp.res && Pp.res.arm, s = Pp.sap; return `<tr><td><b>${Pp.nome}</b></td><td class="n">${Pp.b} × ${Pp.h}</td><td class="n">${f(Pp.Nk, 1)}</td><td>${a ? `${a.n} Ø ${phiTxt(a.phi)}` : '–'}</td><td>${Pp.res && Pp.res.est ? `Ø ${phiTxt(Pp.res.est.phit)} c/ ${Pp.res.est.s}` : '–'}</td><td class="n">S${Pp.nome.slice(1)}: ${f(s.dim.A * 100, 0)} × ${f(s.dim.B * 100, 0)} × ${f(s.dim.h * 100, 0)}</td><td>${s.arm.ax.n} Ø ${phiTxt(s.arm.ax.phi)} c/ ${f(s.arm.ax.sPed || s.arm.ax.s, 1)}</td><td>${s.arm.by.n} Ø ${phiTxt(s.arm.by.phi)} c/ ${f(s.arm.by.sPed || s.arm.by.s, 1)}</td></tr>` }).join('')}</tbody></table>`;
  const laj = o.semLaje ? `<p>Cobertura sem laje: ${esc(o.cob ? o.cob.nome : '')}. Estrutura do telhado conforme projeto próprio.</p>` : `<table class="mt qf"><thead><tr><th>Laje</th><th>lx × ly (m)</th><th>h (cm)</th><th>Positivo x</th><th>Positivo y</th><th>Negativos</th></tr></thead><tbody>${o.lajes.map((L, n) => { const a = L.res && L.res.arm; if (!a) return ''; const ng = (a.neg || []).filter(Boolean); return `<tr><td><b>L${n + 1}</b></td><td class="n">${f(L.lx)} × ${f(L.ly)}</td><td class="n">${o.hLaje}</td><td>Ø ${phiTxt(a.x.phi)} c/ ${a.x.s}</td><td>Ø ${phiTxt(a.y.phi)} c/ ${a.y.s}</td><td>${ng.length ? [...new Set(ng.map(x => `Ø ${phiTxt(x.phi)} c/ ${x.s}`))].join(' · ') : '–'}</td></tr>` }).join('')}</tbody></table>`;
  const bal = (o.balancos || []).filter(B => B.tipo === 'laje' && B.res.arm), balT = bal.length ? `<h3>Lajes em balanço</h3><table class="mt qf"><thead><tr><th>Balanço</th><th>sai × comprimento (m)</th><th>h (cm)</th><th>Em cima (engaste)</th><th>Distribuição</th></tr></thead><tbody>${bal.map(B => `<tr><td><b>${esc(B.nome)}</b></td><td class="n">${f(B.b)} × ${f(B.Lc)}</td><td class="n">${B.h}</td><td>Ø ${phiTxt(B.res.arm.neg[3].phi)} c/ ${B.res.arm.neg[3].s}</td><td>Ø ${phiTxt(B.res.arm.x.phi)} c/ ${B.res.arm.x.s}</td></tr>`).join('')}</tbody></table><p class="muted">As barras de cima atravessam a cinta e entram na laje de dentro: concretar tudo junto.</p>` : '';
  const dados = tbl([['Dimensões (eixo a eixo)', `${o.grid.emL ? 'casa em L, máx. ' : ''}${f(o.inp.X)} × ${f(o.inp.Y)} m${o.grid.emL ? ` (${f(o.area, 1)} m²)` : ''} · pé-direito ${f(o.inp.pd)} m`], ['Cintas / baldrames', `${o.bV} × ${o.hCinta} cm / ${o.bV} × ${o.hBald} cm`], ['Laje', o.semLaje ? 'sem laje (cobertura em telhado)' : `${o.hLaje} cm`], ...(o.cob ? [['Cobertura', o.cob.nome]] : []), ...(o.caixa ? [["Caixa d'água", `${o.caixa.L} L sobre L${o.caixa.laje + 1}`]] : []), ...(o.casinha ? [["Casinha da caixa", `L${o.casinha.laje + 1} · paredes de ${f(o.casinha.h)} m`]] : []), ...(o.inp.platibanda ? [['Platibanda', `${f(o.inp.platibanda)} m de altura`]] : []), ['Concreto estrutural', `${f(o.conc, 2)} m³`], ['Fôrma', `${f(o.forma, 1)} m²`]]);
  const nf = 4, nm = S.f.obra.nome || 'Obra';
  let h = `<section class="folha"><div class="pgrid"><div class="pfig"><div class="fig pla"><h4>Planta de formas (pilares, vigas e lajes)</h4><svg class="dg" viewBox="${P.vb}">${P.s}</svg><p class="muted">■ pilar · ◆ viga apoiada em viga · ◯ vão livre. Cotas em metros, eixo a eixo.</p></div></div><div class="pside"><h3>${esc(nm)}</h3>${dados}${notasGerais(o.inp, (o.apoios || []).length ? `<li>${(o.apoios || []).map(a => esc(a.txt)).join(' ')}</li>` : '')}</div></div>${carimbo('PLANTA DE FORMAS', nm, 1, nf)}</section>`;
  h += `<section class="folha longa"><h3>Vigas: cintas (respaldo)</h3><table class="mt qf">${vHead}<tbody>${o.cintas.map(vRow).join('')}</tbody></table><h3>Vigas: baldrames</h3><table class="mt qf">${vHead}<tbody>${o.balds.map(vRow).join('')}</tbody></table>${carimbo('QUADRO DE VIGAS', nm, 2, nf)}</section>`;
  h += `<section class="folha longa"><h3>Pilares e sapatas</h3>${pil}<h3>Lajes</h3>${laj}${balT}${carimbo('QUADRO DE PILARES, SAPATAS E LAJES', nm, 3, nf)}</section>`;
  h += `<section class="folha longa"><h3>Quadro de ferros da obra</h3>${quadroFerros(o.pieces)}${carimbo('QUADRO DE FERROS', nm, 4, nf)}</section>`;
  return h;
}
function openMemorial(tipo, r, nome, kind) {
  let d = $('printdoc'); if (!d) { d = document.createElement('div'); d.id = 'printdoc'; document.body.appendChild(d) }
  const pr = kind === 'prancha', doc = () => pr ? pranchaDoc(tipo, r, nome) : memorialDoc(tipo, r, nome);
  let st = $('pgland'); if (pr && !st) { st = document.createElement('style'); st.id = 'pgland'; st.textContent = '@media print{@page{size:A4 landscape;margin:8mm}}'; document.head.appendChild(st) } if (!pr && st) st.remove();
  const draw = () => { d.innerHTML = `<div class="mbar no-print"><button class="btn sm" data-mclose="1">← Voltar</button><button class="btn sm pri" data-mprint="1">Imprimir / salvar PDF</button></div><div class="mresp no-print"><label>Responsável técnico<input id="m-resp" value="${esc(S.cfg.resp || '')}" maxlength="60"></label><label>CREA/CAU<input id="m-crea" value="${esc(S.cfg.crea || '')}" maxlength="30"></label></div>${pr ? `<p class="muted no-print" style="margin:4px 0 8px">Prancha em folha A4 deitada. No celular, toque em Imprimir e escolha “Salvar como PDF”.</p><article class="mdoc pdoc">${doc()}</article>` : `<table class="pg"><tbody><tr><td><article class="mdoc">${doc()}</article></td></tr></tbody><tfoot><tr><td><div class="pgsp"></div></td></tr></tfoot></table>`}` };
  const y0 = scrollY; draw(); document.body.classList.add('pm'); if (pr) document.body.classList.add('ppr'); scrollTo(0, 0);
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mclose) { document.body.classList.remove('pm', 'ppr'); d.remove(); const s2 = $('pgland'); if (s2) s2.remove(); keepY(y0) } if (b.dataset.mprint) { try { window.print() } catch (x) { toast('Use o menu do navegador para imprimir') } } };
  d.onchange = e => { if (e.target.id === 'm-resp') S.cfg.resp = e.target.value.trim(); if (e.target.id === 'm-crea') S.cfg.crea = e.target.value.trim(); save(); d.querySelector('.mdoc').innerHTML = doc() };
}

/* ---------- blocos de resultado ---------- */
const stHTML = (st, extra = '') => `<div class="st ${st}"><i aria-hidden="true">${ST[st][0]}</i><b>${ST[st][1]}</b><span>${ST[st][2]}${extra}</span></div>`;
const checksHTML = ch => { let h = '', g = ''; for (const c of ch) { if (c.g !== g) { g = c.g; h += `</ul><div class="cgrp">${esc(g)}</div><ul class="chk-l">` } const u = util(c), sv = semaf(c), showU = u && (GU.test(c.g) || c.st !== 'ok'); h += `<li><span class="dot ${c.st}">${ST[c.st][0]}</span><div>${esc(c.t)} <b class="stw ${c.st}">${STW[c.st]}</b>${showU ? `<span class="uline">${ubar(u.u, sv)}<b class="c-${sv}">uso ${pctU(u.u)}%</b>${sv === 'warn' ? ' <em class="c-warn">perto do limite</em>' : ''}</span>` : ''}${c.v ? `<small>${esc(c.v)}</small>` : ''}${c.causa ? `<div class="dica"><b>Por quê:</b> ${esc(c.causa)}<br><b>Como resolver:</b> ${esc(c.fazer)}</div>` : ''}</div></li>` } return `<ul class="chk-l">${h}</ul>` };
const kp = items => `<div class="kp">${items.map(i => `<div><small>${esc(i[0])}</small><strong>${i[1]}</strong>${i[2] ? `<em>${esc(i[2])}</em>` : ''}</div>`).join('')}</div>`;
const barsBuy = (pcs, marg) => M.corte(pcs).map(g => { const n = g.bars + Math.ceil(g.bars * marg / 100); return `<div class="bi"><b>${n}</b><div class="t">barra${n > 1 ? 's' : ''} de ${phiTxt(g.d)}<small>${g.d <= 5 ? 'CA-60' : 'CA-50'} · 12 m</small></div><div class="k">${fmt(n * 12 * M.kgm(g.d), 1)} kg</div></div>` }).join('');
const pieceTable = pcs => `<div class="scroll"><table><thead><tr><th>Peça</th><th>Ø</th><th class="n">Qtd.</th><th class="n">Cada</th></tr></thead><tbody>${pcs.map(p => `<tr><td>${esc(p.nm)}</td><td>${fmt(p.d, 1)}</td><td class="n">${fmt(p.qty, 0)}</td><td class="n">${fmtF(p.len, 2)} m</td></tr>`).join('')}</tbody></table></div>`;
function cutPlan(pcs) { return M.corte(pcs).map(g => `<h4 style="margin:10px 0 4px">${phiTxt(g.d)} · ${g.bars} barra${g.bars > 1 ? 's' : ''}</h4>` + g.pat.slice(0, 12).map(p => { const gr = {}; p.c.forEach(c => gr[c] = (gr[c] || 0) + 1); return `<div class="muted"><strong style="color:var(--ink)">${p.n}×</strong> ${Object.entries(gr).sort((a, b) => b[0] - a[0]).map(([c, k]) => `${k} × ${fmtF(c / 100, 2)} m`).join(' + ')}${p.r > 0 ? ` · sobra ${fmtF(p.r / 100, 2)} m` : ''}</div><div class="cut" aria-hidden="true">${p.c.map(c => `<i style="width:${c / 12}%">${c >= 150 ? fmt(c / 100, 2) : ''}</i>`).join('')}</div>` }).join('') + (g.pat.length > 12 ? `<p class="muted">e mais ${g.pat.length - 12} padrões</p>` : '')).join('') }

/* ---------- telas ---------- */
const VIEWS = { inicio: ['Início', I.home], obra: ['Obra', I.obra], pecas: ['Peças', I.peca], lista: ['Lista', I.lista], mais: ['Mais', I.mais] };
function renderNav() { $('nav').innerHTML = Object.entries(VIEWS).map(([k, v]) => `<button data-v="${k}" ${S.view === k ? 'aria-current="page"' : ''}>${v[1]}<span>${v[0]}</span></button>`).join('') }
/* rolagem: cada tela guarda a sua posição; voltar devolve o usuário ao mesmo ponto, ir para uma tela nova começa no topo */
const scrollMem = {};
try { history.scrollRestoration = 'manual' } catch (e) { }
function keepY(y) { const go2 = () => scrollTo(0, Math.min(y, Math.max(0, document.documentElement.scrollHeight - innerHeight))); go2(); requestAnimationFrame(go2) }
function anchorKeep(el, fn) { if (!el || !el.isConnected) { fn(); return } const t0 = el.getBoundingClientRect().top; fn(); if (el.isConnected) { const d = el.getBoundingClientRect().top - t0; if (Math.abs(d) > 1) scrollBy(0, d) } }
function go(v, push = true, back = false) { if (!VIEWS[v]) v = 'inicio'; scrollMem[S.view] = scrollY; S.armOpen = false; if (view3) { view3.stop(); view3 = null } const from = S.view; S.view = v; save(); renderNav(); render(); if (push && location.hash !== '#' + v) history.pushState({ v, from }, '', '#' + v); if (back && scrollMem[v] !== undefined) keepY(scrollMem[v]); else scrollTo(0, 0) }

function vInicio() {
  $('ttl').textContent = 'Calculadora Estrutural';
  return `<section class="hero"><svg class="art" viewBox="0 0 200 160" aria-hidden="true"><g fill="none" stroke="#ff6a13" stroke-width="3"><rect x="40" y="30" width="22" height="120"/><rect x="40" y="18" width="150" height="16"/><path d="M44 50h14M44 70h14M44 90h14M44 110h14M44 130h14"/></g><g stroke="#ffffff55" stroke-width="2"><path d="M70 26h110M70 30h110"/></g></svg>
  <h2>Concreto armado na palma da mão</h2><p>Vigas, pilares, lajes e sapatas pela NBR 6118:2023. Você digita as medidas e o app calcula a ferragem, desenha, mostra em 3D e diz o que passou e o que não passou.</p>
  <div class="row"><button class="btn pri" data-go="obra">Montar minha obra</button><button class="btn lite" data-go="pecas">Calcular uma peça</button></div></section>
  <div class="card"><h3 style="margin-bottom:10px">O que você quer calcular?</h3><div class="mods">
  <button data-peca="viga">${I.viga}<b>Viga e baldrame</b><span>Um vão, contínua ou balanço. Dimensiona ou verifica a existente.</span></button>
  <button data-peca="pilar">${I.pilar}<b>Pilar</b><span>Flexão nas duas direções, esbeltez e 2ª ordem.</span></button>
  <button data-peca="laje">${I.laje}<b>Laje maciça</b><span>Calculada como placa, com qualquer combinação de bordas.</span></button>
  <button data-peca="sapata">${I.sapata}<b>Sapata</b><span>Isolada, com ou sem momento. Sem sondagem fica pendente.</span></button>
  <button data-go="obra">${I.obra}<b>Obra guiada</b><span>Casa inteira: laje, cintas, pilares, baldrames e sapatas.</span></button>
  <button data-go="lista">${I.lista}<b>Lista e orçamento</b><span>Barras de 12 m com plano de corte e seus preços.</span></button></div></div>
  <div class="card"><h3 style="margin-bottom:10px">Como ler o resultado</h3><div class="legend">${Object.entries(ST).map(([k, v]) => `<div><span class="dot ${k}">${v[0]}</span><span><strong>${v[1]}</strong><br><span class="muted">${v[2]}</span></span></div>`).join('')}</div></div>
  <div class="note"><strong>Importante.</strong> Este app faz <strong>pré-dimensionamento</strong> pelas NBR 6118:2023, 6120:2019, 6122:2022 e 8681. Ele não substitui o projeto estrutural de engenheiro civil com ART (Lei 6.496/1977). Use o resultado para estudar, orçar e conversar com o seu engenheiro.</div>`;
}

let lastRes = null, lastTipo = null, debT;
function vPecas() {
  $('ttl').textContent = 'Calcular uma peça';
  const t = S.peca, v = S.f[t], hasModo = t === 'viga' || t === 'pilar';
  return `<div class="chips" role="group" aria-label="Tipo de peça">${['viga', 'pilar', 'laje', 'sapata'].map(k => `<button data-peca="${k}" aria-pressed="${k === t}">${I[k]}${{ viga: 'Viga', pilar: 'Pilar', laje: 'Laje', sapata: 'Sapata' }[k]}</button>`).join('')}</div>
  <div class="card" id="form">${hasModo ? `<div class="seg" role="group" aria-label="Modo"><button data-modo="dim" aria-pressed="${v.modo !== 'ver'}">Dimensionar do zero</button><button data-modo="ver" aria-pressed="${v.modo === 'ver'}">Verificar a existente</button></div>` : ''}${formHTML(t, F[t], v)}
  <div class="row" style="margin-top:14px"><button class="btn sm" data-reset="1" type="button">Valores de exemplo</button></div>${exNote}</div>
  <div id="res"></div>`;
}
function resultPeca() {
  const t = S.peca, r = calcPeca(t, S.f[t]); lastRes = r; lastTipo = t;
  document.querySelectorAll('#form .f').forEach(w => w.classList.remove('bad'));
  if (!r || r.bad) { (r && r.bad || []).forEach(i => $(`w-${t}-${i}`)?.classList.add('bad')); $('res').innerHTML = `<div class="st fail"><i>✕</i><b>Confira os campos marcados</b><span>${esc(r && r.err || 'Use números maiores que zero. Pode usar vírgula.')}</span></div>`; return }
  if (r.err && !r.checks.length) { $('res').innerHTML = stHTML('fail') + `<div class="card">${esc(r.err)}</div>`; return }
  const tabs = [['resumo', 'Resumo'], ['desenho', 'Desenhos'], ['3d', '3D'], ['verif', 'Verificações'], ['memo', 'Memória']];
  const nFail = r.checks.filter(c => c.st !== 'ok').length;
  let h = stHTML(r.status, nFail ? ` · ${nFail} ponto${nFail > 1 ? 's' : ''} em Verificações` : ` · ${r.checks.length} verificações`);
  if (r.err) h += `<div class="card">${esc(r.err)}</div>`;
  const dgi = diagItems(r, S.f[t].nome || t), wc = worstCls(r);
  if (r.status !== 'ok' || wc === 'warn') h += diagBox(dgi, diagElem(t, r), r.status === 'ok' ? 'Aprovado, com pontos perto do limite' : 'Diagnóstico');
  h += sugPeca(t, r);
  armCtx = { where: 'peca', tipo: t };
  if (t !== 'laje' && !(r.err && !r.arm && t === 'pilar')) { const manual = (t === 'sapata' && !!S.f.sapata.arm) || ((t === 'viga' || t === 'pilar') && S.f[t].modo === 'ver'); h += armBar(manual) + `<div id="armp">${S.armOpen ? armPanel(t, r) : ''}</div>` }
  h += optsHTML(t, r);
  h += `<div class="seg no-print" role="tablist">${tabs.map(([k, l]) => `<button data-tab="${k}" aria-pressed="${S.tab === k}">${l}</button>`).join('')}</div><div id="tabc"></div>`;
  h += `<div class="row no-print" style="margin-top:12px"><button class="btn ${isLocked(r) ? '' : 'pri '}full" data-salvar="1">${isLocked(r) ? `Salvar como rascunho reprovado (fica fora da compra)` : `Salvar na obra “${esc(S.obraNome || 'Minha obra')}”`}</button></div>`;
  h += legalHTML();
  $('res').innerHTML = h; renderTab();
}
function equivHTML(r) {
  const grp = (title, list, key, unit) => {
    if (!list || list.length < 2) return '';
    const ok = list.filter(o => o.status !== 'fail'), minKg = ok.length ? Math.min(...ok.map(o => o.kg)) : null, minPhi = ok.length ? Math.min(...ok.map(o => o.phi)) : null, maxN = ok.length ? Math.max(...ok.map(o => o.n * (o.layers || 1))) : null;
    return `<h4 class="eqh">${title}</h4><div class="optrow" role="radiogroup" aria-label="${title}">${list.map(o => {
      if (o.status === 'fail') return `<button class="opt off" disabled title="${esc(o.motivo)}"><b>Não serve</b><span>${o.n ? `${o.n} Ø ${phiTxt(o.phi)}` : `Ø ${phiTxt(o.phi)}`}</span><small>${esc((o.motivo || '').replace(/ \(.*\)$/, '').replace(' ≤ ', ' > ').replace(' ≥ ', ' < '))}</small></button>`;
      const tags = [o.kg === minKg && 'Mais econômica', o.phi === minPhi && o.phi <= 12.5 && 'Mais fácil de achar', (o.layers > 1 || o.n * (o.layers || 1) === maxN) && ok.length > 1 && o.layers > 1 && 'Mais congestionada'].filter(Boolean);
      return `<button class="opt" role="radio" data-${key}="${o.phi}" aria-checked="${!!o.atual}"><b>${o.n} Ø ${phiTxt(o.phi)}${unit}</b><span>${o.layers > 1 ? `${o.layers} camadas` : '1 camada'} · ${fmtF(o.As, 2)} cm²</span><small>aço total da viga ${fmt(o.kg, 1)} kg · passa em todas as verificações</small>${tags.map(t => `<em class="eqtag">${t}</em>`).join('')}</button>` }).join('')}</div>`;
  };
  const g = grp('Armadura positiva (embaixo)', r.opcoes, 'opinf', '') + grp('Armadura negativa (em cima, nos apoios)', r.opcoesSup, 'opsup', '') + grp('Armadura de pele (em cada face)', r.opcoesPele, 'oppele', ' por face');
  if (!g) return '';
  let cmp = '';
  if (r.original) {
    const o = r.original, tx = x => x ? `${x.n} Ø ${phiTxt(x.phi)}${x.layers > 1 ? ` (${x.layers} camadas)` : ''}` : '–', kgNow = M.corte(r.pieces || []).reduce((s2, q) => s2 + q.kgUsed, 0);
    cmp = `<div class="eqcmp"><h4>Original × escolhida</h4><table><thead><tr><th></th><th>Cálculo automático</th><th>Escolhida</th></tr></thead><tbody><tr><td>Embaixo</td><td>${tx(o.inf)}</td><td>${tx(r.inf)}</td></tr><tr><td>Em cima</td><td>${tx(o.sup)}${o.sup && o.sup.porta ? ' porta-estribo' : ''}</td><td>${tx(r.sup)}${r.sup.porta ? ' porta-estribo' : ''}</td></tr>${o.pele || r.pele ? `<tr><td>Pele (cada face)</td><td>${tx(o.pele)}</td><td>${tx(r.pele)}</td></tr>` : ''}<tr><td>Aço total</td><td>${fmt(o.kg, 1)} kg</td><td>${fmt(kgNow, 1)} kg</td></tr><tr><td>Norma</td><td class="c-${o.status}">${ST[o.status][1]}</td><td class="c-${r.status}">${ST[r.status][1]}</td></tr></tbody></table><button class="btn sm" data-opreset="1">Voltar ao cálculo automático</button></div>`;
  }
  return `<div class="card opts" id="equiv"><h3>Equivalência de bitolas (opções prontas)</h3><p class="muted">Para quando a loja não tem a bitola calculada. Cada opção foi <b>recalculada inteira</b> pelo motor: resistência, cortante, flecha, fissuras, ancoragem, armadura mínima e máxima e espaço para a brita, com as barras redistribuídas em camadas quando precisa. A troca atualiza desenho, 3D, lista de compra, plano de corte e memória de cálculo. Para escolher barra por barra, use “Editar armadura”.</p>${g}${cmp}</div>`;
}
function optsHTML(t, r) {
  if (t === 'viga' && ((r.opcoes && r.opcoes.length > 1) || (r.opcoesSup && r.opcoesSup.length > 1) || (r.opcoesPele && r.opcoesPele.length > 1))) return equivHTML(r);
  if (t === 'viga' && r.opcoes && r.opcoes.length > 1) {
    let k = 0; const okL = r.opcoes.filter(o => o.status !== 'fail'), cheap = okL.length ? okL[0].phi : null;
    return `<div class="card opts"><h3>Opções de ferragem de baixo</h3><p class="muted">Cada opção foi recalculada inteira (resistência, cortante, flecha e fissuras). Toque para trocar: desenho, 3D, lista e plano de corte mudam juntos.</p><div class="optrow" role="radiogroup">${r.opcoes.map(o => o.status === 'fail' ? `<button class="opt off" disabled title="${esc(o.motivo)}"><b>Bloqueada</b><span>${o.n ? `${o.n} Ø ${phiTxt(o.phi)}` : `Ø ${phiTxt(o.phi)}`}</span><small>${esc(o.motivo.replace(/ \(.*\)$/, '').replace(' ≤ ', ' > ').replace(' ≥ ', ' < '))}</small></button>` : `<button class="opt" role="radio" data-opinf="${o.phi}" aria-checked="${o.atual}"><b>Opção ${++k}${o.phi === cheap ? ' · mais leve' : ''}</b><span>${o.n} Ø ${phiTxt(o.phi)}</span><small>${o.layers} camada${o.layers > 1 ? 's' : ''} · ${fmtF(o.As, 2)} cm² · ${fmt(o.kg, 1)} kg de aço</small></button>`).join('')}</div></div>`;
  }
  if ((t === 'laje' || t === 'sapata') && !r.err && r.inp) {
    const L0 = t === 'laje' ? M.lajeOpcoes(r.inp) : M.sapataOpcoes(r.inp), kmin = Math.min(...L0.filter(o => o.status !== 'fail').map(o => o.kg)), L = L0.filter(o => o.status === 'fail' || o.atual || o.kg <= 1.8 * kmin), okL = L.filter(o => o.status !== 'fail'); if (okL.length < 2) return '';
    const facil = phi => [6.3, 8, 10].includes(+phi), manual = t === 'laje' ? !!r.inp.phiSel : !!r.inp.arm; let k = 0;
    return `<div class="card opts" id="presets"><h3>Armaduras prontas</h3><p class="muted">${t === 'laje' ? 'A laje inteira com <b>uma bitola só</b> (fica mais fácil comprar e cortar).' : 'A mesma bitola nas duas direções da malha, com espaçamento redondo de obra.'} Cada opção foi <b>recalculada inteira</b> pelo motor (${t === 'laje' ? 'momentos, cortante, flecha, fissuras e espaçamentos' : 'flexão, espaçamento 10–20 cm, ancoragem e tensões'}); as que não passam ficam bloqueadas. O peso é do aço desta peça.</p><div class="optrow" role="radiogroup">${L.map(o => o.status === 'fail' ? `<button class="opt off" disabled title="${esc(o.motivo)}"><b>Bloqueada</b><span>Ø ${phiTxt(o.phi)}</span><small>${esc(String(o.motivo).slice(0, 90))}</small></button>` : `<button class="opt" role="radio" data-preset="${t}|${o.phi}${o.s ? '|' + o.s : ''}" aria-checked="${!!o.atual}"><b>Opção ${++k}${o.leve ? ' · mais leve' : ''}${facil(o.phi) ? ' · fácil de achar' : ''}</b><span>Ø ${phiTxt(o.phi)}${o.s ? ` c/ ${fmtF(o.s, o.s % 1 ? 1 : 0)}` : ''}</span><small>${esc(o.desc)} · ${fmt(o.kg, 1)} kg de aço</small></button>`).join('')}</div>${manual ? '<div class="row" style="margin-top:8px"><button class="btn sm" data-preset="' + t + '|auto">Voltar ao cálculo automático</button></div>' : ''}</div>`;
  }
  if (t === 'pilar' && r.opts && r.opts.length > 1) {
    const cur = r.arm ? r.arm.n + '|' + r.arm.phi : '';
    return `<div class="card opts"><h3>Opções de armadura do pilar</h3><p class="muted">Todas resistem aos esforços com 2ª ordem e respeitam os limites de bitola e espaçamento. Toque para trocar.</p><div class="optrow" role="radiogroup">${r.opts.slice(0, 4).map((o, i) => `<button class="opt" role="radio" data-oppil="${o.n}|${o.phi}" aria-checked="${o.n + '|' + o.phi === cur}"><b>Opção ${i + 1}${i === 0 ? ' · menos aço' : ''}</b><span>${o.n} Ø ${phiTxt(o.phi)}</span><small>${fmtF(o.As, 2)} cm² · usa ${fmt(o.u * 100, 0)}% da resistência</small></button>`).join('')}</div></div>`;
  }
  return '';
}
function renderTab() {
  const r = lastRes, t = lastTipo, el = $('tabc'); if (!el || !r) return;
  if (view3) { view3.stop(); view3 = null }
  const tab = S.tab;
  if (tab === 'resumo') {
    let k = [];
    if (t === 'viga') k = [['Momento positivo', `${fmt(r.Md.pos, 1)} kN·m`, `resiste ${fmt(r.MRd.pos, 1)}`], ['Momento negativo', `${fmt(r.Md.neg, 1)} kN·m`, r.Md.neg ? `resiste ${fmt(r.MRd.neg, 1)}` : 'não há'], ['Cortante', `${fmt(r.Md.V, 1)} kN`, `resiste ${fmt(r.est.VRd3, 1)}`], ['Flecha', `${fmt(Math.max(...r.flechas.map(f => f.wt)), 1)} mm`, `limite ${fmt(Math.min(...r.flechas.map(f => f.lim)), 1)} mm`]];
    if (t === 'pilar') k = [['Carga de cálculo', `${fmt(r.Nd, 0)} kN`, `γn = ${fmt(r.gn, 2)}`], ['Momento em x', `${fmt(r.dx.Mtot / 100, 1)} kN·m`, `λ = ${fmt(r.dx.lam, 0)}`], ['Momento em y', `${fmt(r.dy.Mtot / 100, 1)} kN·m`, `λ = ${fmt(r.dy.lam, 0)}`], ['Armadura', `${r.arm.n} Ø ${fmt(r.arm.phi, 1)}`, `${fmt(100 * r.arm.As / (r.inp.b * r.inp.h), 2)}% da seção`]];
    if (t === 'laje') k = r.inp.balanco ? [['Momento no engaste', `${fmt(r.Md.neg[3], 2)} kN·m/m`], ['Negativo', `Ø ${fmt(r.arm.neg[3].phi, 1)} c/ ${r.arm.neg[3].s}`], ['Flecha', `${fmt(r.flecha.wt, 1)} mm`, `limite ${fmt(r.flecha.lim, 1)}`], ['Carga de cálculo', `${fmt(r.cargas.qd, 2)} kN/m²`]] : [['Armadura em x', `Ø ${fmt(r.arm.x.phi, 1)} c/ ${r.arm.x.s}`, `mx = ${fmt(r.Md.mx, 2)} kN·m/m`], ['Armadura em y', `Ø ${fmt(r.arm.y.phi, 1)} c/ ${r.arm.y.s}`, `my = ${fmt(r.Md.my, 2)} kN·m/m`], ['Flecha', `${fmt(r.flecha.wt, 1)} mm`, `limite ${fmt(r.flecha.lim, 1)} mm`], ['Carga de cálculo', `${fmt(r.cargas.qd, 2)} kN/m²`, `g ${fmt(r.cargas.g, 2)} + q ${fmt(r.cargas.q, 2)}`]];
    if (t === 'sapata') k = [['Tamanho', `${fmt(r.dim.A * 100, 0)} × ${fmt(r.dim.B * 100, 0)} cm`], ['Altura', `${fmt(r.dim.h * 100, 0)} cm`, `borda ${fmt(r.dim.h0 * 100, 0)} cm`], ['Tensão no solo', `${fmt(r.dim.sm, 0)} kPa`, r.inp.sigma ? `admissível ${r.inp.sigma}` : `sem sondagem · estimativa ${r.inp.sigmaEst || 100}`], ['Malha', `Ø ${fmt(r.arm.ax.phi, 1)} c/ ${fmt(r.arm.ax.s, 0)}`, `e Ø ${fmt(r.arm.by.phi, 1)} c/ ${fmt(r.arm.by.s, 0)}`]];
    const extra = [['Concreto', `${fmtF(r.conc, 2)} m³`], ['Forma', `${fmtF(r.forma, 1)} m²`]];
    let h = kp(k);
    if (t === 'viga' && r.original) h += `<div class="note">Armadura por <b>equivalência comercial</b> escolhida por você (todas as verificações refeitas). O cálculo automático era ${r.original.inf ? `${r.original.inf.n} Ø ${phiTxt(r.original.inf.phi)} embaixo` : ''}. Isso fica registrado na memória de cálculo.</div>`;
    if (t === 'viga' && r.autoTroca) h += '<div class="note">A primeira bitola calculada não passava em tudo; o app trocou sozinho pela opção comercial mais leve que passa. Está registrado na memória de cálculo.</div>';
    if (t === 'viga' && r.inp.modo === 'ver' && r.peleReq && !(r.pele && r.pele.As >= r.peleReq.As - 1e-6)) h += `<div class="lock"><b>⚠ Armadura de pele abaixo do exigido</b><span>Viga com h > 60 cm precisa de pelo menos ${fmtF(r.peleReq.As, 2)} cm² de pele em cada face (NBR 6118, 17.3.5.2.3). Sem ela, a alma fissura.</span></div>`;
    if (isLocked(r)) h += lockCard(r, 'Lista de compra, peças cortadas e plano de corte bloqueados');
    else {
      if (r.status === 'pend') h += '<div class="note">Liberado como <b>estimativa</b>: falta a sondagem do solo. Confirme antes de comprar o material da fundação.</div>';
      h += `<h3 style="margin:6px 0 8px">Comprar (barras de 12 m)</h3><div class="bars">${barsBuy(r.pieces, 0)}</div>` + kp(extra.concat([['Aço', `${fmt(M.corte(r.pieces).reduce((s, g) => s + g.kg, 0), 1)} kg`], ['Arame recozido', `${fmt(Math.max(.5, M.corte(r.pieces).reduce((s, g) => s + g.kgUsed, 0) * .02), 1)} kg`]]));
      h += `<details class="card"><summary>Lista de peças cortadas</summary>${pieceTable(r.pieces)}</details><details class="card"><summary>Plano de corte</summary>${cutPlan(r.pieces)}</details>`;
    }
    el.innerHTML = h;
  }
  if (tab === 'desenho') {
    let h = '';
    if (t === 'viga') {
      const e = r.env;
      h += diagViga(r) + secViga(r) + elevViga(r);
      h += diag(e.x, [{ y: e.Mmax, c: 'var(--acc)' }, ...(Math.min(...e.Mmin) < -0.01 ? [{ y: e.Mmin, c: '#3b82c4', lab: 1 }] : [])], { title: 'Momento fletor de cálculo (envoltória com carga alternada)', unit: 'kN·m', marks: [{ y: r.MRd.pos, c: 'var(--ok)', t: 'MRd+' }, ...(r.Md.neg ? [{ y: -r.MRd.neg, c: 'var(--ok)', t: 'MRd−' }] : [])] });
      h += diag(e.x, [{ y: e.Vmax, c: '#8b5cf6' }, { y: e.Vmin, c: '#8b5cf6', lab: 1 }], { title: 'Esforço cortante de cálculo', unit: 'kN', inv: false, marks: [{ y: r.est.VRd3, c: 'var(--ok)', t: 'VRd3' }, { y: -r.est.VRd3, c: 'var(--ok)', t: '' }] });
      const kf = r.flechas.length ? r.flechas[0].wt / Math.max(1e-9, Math.max(...e.wqp.map(Math.abs)) * 1000) : 1;
      h += diag(e.x, [{ y: e.wqp.map(w => w * 1000 * kf), c: '#0ea5a4' }], { title: 'Deformada de longo prazo (fissurada + fluência)', unit: 'mm', inv: false });
      if (r.inp.modo === 'ver') { const u = e.x.map((x, i) => e.Mmax[i] > 0 ? e.Mmax[i] / r.MRd.pos * 100 : (e.Mmin[i] < 0 && r.MRd.neg ? -e.Mmin[i] / r.MRd.neg * 100 : 0)); h += diag(e.x, [{ y: u, c: '#ef4444' }], { title: 'Diagrama de vulnerabilidade: % da resistência usada', unit: '%', inv: false, marks: [{ y: 100, c: 'var(--fail)', t: '100%' }] }) }
      h += estriboSVG(r.estribo, r.est.phit);
    }
    if (t === 'pilar') h += secPilar(r) + interacao(r) + estriboSVG(r.estribo, r.est.phit);
    if (t === 'laje') h += plantaLaje(r) + heat(r, 'mx') + heat(r, 'my') + (r.reac ? `<div class="fig"><h4>Reação nas vigas (charneiras plásticas), por kN/m² de carga</h4><table><tbody>${['Borda de baixo', 'Borda da direita', 'Borda de cima', 'Borda da esquerda'].map((n, e) => `<tr><td>${n}</td><td class="n">${fmtF(r.reac[e].r, 3)} × p</td><td class="n">= ${fmtF(r.reac[e].r * (r.cargas.g + r.cargas.q), 2)} kN/m (serviço)</td></tr>`).join('')}</tbody></table></div>` : '');
    if (t === 'sapata') h += sapataSVG(r);
    el.innerHTML = h;
  }
  if (tab === '3d') {
    el.innerHTML = `<div class="v3d" id="v3d"></div><div class="legend3d"><span><i style="background:#1c2430;height:2px"></i>Cotas do concreto</span><span><i style="background:#b5652e"></i>Barras principais</span><span><i style="background:#d9a066"></i>Estribos</span><span><i style="background:#e0605a"></i>Negativos e arranques</span><span><i style="background:#bfc4c0"></i>Concreto</span>${t === 'viga' && r.pele ? '<span><i style="background:#0ea5a4"></i>Armadura de pele</span>' : ''}</div>${r.status !== 'ok' || worstCls(r) === 'warn' ? `<p class="muted" style="margin:4px 0">No 3D, o vermelho marca a região que não passou e o amarelo, a que está perto do limite.</p>` : ''}`;
    const seg3 = el.previousElementSibling && el.previousElementSibling.classList.contains('seg') ? el.previousElementSibling : document.querySelector('.seg'), y3 = scrollY;
    show3D($('v3d'), t, r, () => { S.tab = 'resumo'; save(); document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tab === 'resumo')); renderTab(); if (seg3 && seg3.isConnected) { const tp = seg3.getBoundingClientRect().top; if (tp < 0 || tp > innerHeight * .6) seg3.scrollIntoView({ block: 'start' }) } else keepY(y3) });
  }
  if (tab === 'verif') el.innerHTML = `<div class="card">${checksHTML(r.checks)}</div>`;
  if (tab === 'memo') el.innerHTML = `<div class="card">${isLocked(r) ? '<div class="lock"><b>🔒 Memorial final bloqueado</b><span>A peça não passou em todas as verificações. A memória abaixo fica só para estudo e diagnóstico.</span></div>' : ''}<ol class="memo">${r.memo.filter(Boolean).map(m => `<li>${esc(m)}</li>`).join('')}</ol>${isLocked(r) ? '' : `<div class="row" style="margin-top:10px"><button class="btn sm" data-copymemo="1">Copiar memorial</button><button class="btn sm pri" data-memorial="1">Memorial de cálculo (PDF)</button><button class="btn sm" data-prancha="1">Prancha técnica (PDF)</button></div>`}</div>`;
}

let obraRes = null, obra3DOpen = false, planSel = null, o3dY = null, odY = null;
const gridSig = (p, g) => `${p.X}|${p.Y}|${p.vaoMax}|${p.tipologia}|${g ? g.nx + 'x' + g.ny : ''}|${p.bx ? p.bx.map(a => a.length).join('-') : ''}`;
function recalcObra(np, opt) {
  const c = obra3DOpen && view3 && view3.cam ? view3.cam() : null, y = scrollY;
  obraRes = M.obra(np); obraRes.inp = np;
  if (view3) { view3.stop(); view3 = null }
  renderObra();
  if (obra3DOpen) open3DObra(c, opt.sel);
  keepY(y);
}
function commitMalha(m, opt = {}) {
  const v = S.f.obra, p = obraRes.inp, g0 = obraRes.grid, gy = m.gy;
  let bx = m.bx ? m.bx.map(a => a.map(x => +(+x).toFixed(3))) : null, gx = m.gx;
  if (bx && bx.length !== gy.length - 1) bx = null;
  if (bx) { gx = unionX(bx); if (sameBands(bx)) bx = null }
  const X = +gx[gx.length - 1].toFixed(3), Y = +gy[gy.length - 1].toFixed(3);
  if (X > 30 || Y > 30) { toast('Use até 30 m de lado'); return }
  let rem = m.rem || [], fix = m.fix || [];
  if (!m.keysOk && (gx.length !== g0.gx.length || gx.some((x, i) => Math.abs(x - g0.gx[i]) > 1e-3))) { rem = remapX(rem, g0.gx, gx); fix = remapX(fix, g0.gx, gx) }
  v.X = X; v.Y = Y; const ix = $('obra-X'), iy = $('obra-Y'); if (ix) ix.value = String(X).replace('.', ','); if (iy) iy.value = String(Y).replace('.', ',');
  const np = Object.assign({}, p, { X, Y, gx, gy, rem, fix, bx: bx || undefined }); delete np._fixAuto;
  const sig0 = gridSig(p, g0), sig1 = gridSig(np, { nx: gx.length - 1, ny: gy.length - 1 });
  if (opt.clearArm || sig0 !== sig1) { delete v.arm; delete np.arm } else if (v.arm) { np.arm = v.arm; v.armSig = sig1 }
  v.malha = { key: `${X}|${Y}|${np.vaoMax}|${np.tipologia}`, gx, gy, rem, fix, bx: bx || undefined }; comodosSync(gy, bx || gy.slice(1).map(() => gx.slice())); save();
  if (opt.planSel !== undefined) planSel = opt.planSel;
  recalcObra(np, opt);
  toast(obraRes.status === 'fail' ? 'Recalculado: alguma peça não passou' : 'Obra recalculada');
}
function malhaOp(ax, op, i, val) {
  const g = obraRes.grid, gx = g.gx.slice(), gy = g.gy.slice(), fix = (g.fix || []).slice();
  let rem = g.rem.slice();
  const L = op === 'set' ? Math.round(num(val) * 100) / 100 : 0;
  if (op === 'set' && !(L >= 1)) { toast('Vão mínimo de 1,00 m'); renderObra(); return }
  if (ax[0] === 'b') {     // uma faixa só: o total não muda
    const j = +ax.slice(1), B = bandsOf(g), A = B[j], n = A.length - 1;
    if (op === 'set') { const d = L - (A[i + 1] - A[i]); if (n === 1) { toast('Esta faixa tem um vão só: mude o comprimento total da casa'); renderObra(); return }
      if (i < n - 1) { const nv = A[i + 1] + d; if (nv > A[i + 2] - 1 + 1e-9) { toast('Não cabe: o vão seguinte desta faixa ficaria com menos de 1 m'); renderObra(); return } A[i + 1] = +nv.toFixed(3) }
      else { const nv = A[i] - d; if (nv < A[i - 1] + 1 - 1e-9) { toast('Não cabe: o vão anterior desta faixa ficaria com menos de 1 m'); renderObra(); return } A[i] = +nv.toFixed(3) } }
    if (op === 'div') { if (A[i + 1] - A[i] < 2) { toast('Para dividir, o vão precisa ter pelo menos 2 m'); return } A.splice(i + 1, 0, +(Math.round((A[i] + A[i + 1]) / 2 * 20) / 20).toFixed(3)) }
    if (op === 'jun') A.splice(i + 1, 1);
    S.vaosBand = true; commitMalha({ gy, bx: B, rem, fix }, { clearArm: op !== 'set', planSel: null }); return;
  }
  const arr = ax === 'x' ? gx : gy, idx = ax === 'x' ? 0 : 1; let B = g.bx ? bandsOf(g) : null;
  const shift = f => { const sh = ks => ks.map(k => k.split(',').map(Number)).map(f).filter(Boolean).map(a => a.join(',')); rem = sh(rem); fix.splice(0, fix.length, ...sh(fix)) };
  if (op === 'set') { const d = L - (arr[i + 1] - arr[i]); for (let k = i + 1; k < arr.length; k++) arr[k] = +(arr[k] + d).toFixed(3) }
  if (op === 'div') { if (arr[i + 1] - arr[i] < 2) { toast('Para dividir, o vão precisa ter pelo menos 2 m'); return } arr.splice(i + 1, 0, +(Math.round((arr[i] + arr[i + 1]) / 2 * 20) / 20).toFixed(3)); shift(a => { if (a[idx] > i) a[idx]++; return a }); if (B && ax === 'y') B.splice(i + 1, 0, B[i].slice()) }
  if (op === 'jun') { const r0 = i + 1; arr.splice(r0, 1); shift(a => { if (a[idx] === r0) return null; if (a[idx] > r0) a[idx]--; return a }); if (B && ax === 'y') { B[i] = unionX([B[i], B[i + 1]]); B.splice(i + 1, 1) } }
  commitMalha({ gx, gy, rem, fix, bx: B || undefined, keysOk: true }, { clearArm: op !== 'set', planSel: null });
}
function open3DObra(cam, sel) {
  const el = $('o3d'); if (!el) return;
  el.innerHTML = '<div class="v3d" id="v3do"></div><div class="legend3d"><span><i style="background:#ff8a3d"></i>Cintas</span><span><i style="background:#c07a4a"></i>Baldrames</span><span><i style="background:#8d969b"></i>Pilares e sapatas</span><span><i style="background:#4ea1ff"></i>Vão livre</span></div>';
  obra3DOpen = true;
  const yo = o3dY !== null ? o3dY : scrollY;
  show3D($('v3do'), 'obra', obraRes, () => { obra3DOpen = false; o3dY = null; $('o3d').innerHTML = ''; keepY(yo) }, {
    cam, sel, onEl: nome => { S.armOpen = false; openOd(nome); $('odet').scrollIntoView({ block: 'start' }) }, edit: m => { const g = obraRes.grid, lineCount = m.gx.length !== g.gx.length || m.gy.length !== g.gy.length; commitMalha(Object.assign({ bx: g.bx ? bandsOf(g) : undefined, keysOk: !g.bx }, m), { sel: m.sel, planSel: m.sel, clearArm: lineCount }) }
  });
}
/* ---------- planta por cômodos: linhas da frente para os fundos, cômodos lado a lado ---------- */
const COMODOS = ['Sala', 'Cozinha', 'Quarto', 'Suíte', 'Banheiro', 'Lavabo', 'Área de serviço', 'Corredor', 'Garagem', 'Escritório', 'Varanda coberta', 'Despensa', 'Escada', 'Outro'];
const comDef = () => ({ on: true, L: [{ p: '3,5', c: [{ n: 'Sala', w: '4' }, { n: 'Cozinha', w: '4' }] }, { p: '3,5', c: [{ n: 'Quarto', w: '3' }, { n: 'Banheiro', w: '2' }, { n: 'Quarto', w: '3' }] }] });
const comTot = l => l.c.reduce((s, c) => s + (num(c.w) || 0), 0);
function comodosHTML() {
  const v = S.f.obra, C = v.com, on = !!(C && C.on);
  let h = `<div class="card com" id="comodos"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Planta por cômodos</h3><label class="chk" style="margin:0"><input type="checkbox" data-comop="on"${on ? ' checked' : ''}> Usar</label></div>`;
  if (!on) return h + `<p class="muted" style="margin:6px 0 0">Ligue para montar a casa cômodo por cômodo (sala, quarto, banheiro…). Desligado, o app divide a casa sozinho pelas medidas totais.</p></div>`;
  const tots = C.L.map(comTot), X = Math.max(...tots);
  h += `<p class="muted" style="margin:6px 0 10px">Monte a casa em <b>linhas</b>, da frente para os fundos. Em cada linha os cômodos ficam lado a lado, da esquerda para a direita, e ocupam a profundidade da linha. Cada parede entre cômodos vira viga; onde ela encontra outra viga, o app decide se precisa de pilar. <b>Casa em L:</b> deixe uma linha mais curta e escolha de que lado ela encosta.</p>`;
  C.L.forEach((l, li) => {
    const t = tots[li], bad = Math.abs(t - X) > 0.005, dir = l.al === 'd';
    h += `<div class="comL"><div class="comH"><b>Linha ${li + 1}${li === 0 ? ' · frente' : li === C.L.length - 1 ? ' · fundos' : ''}</b><label>profundidade <input inputmode="decimal" data-comp="${li}" value="${esc(l.p)}"> m</label>${C.L.length > 1 ? `<button class="btn sm" data-comop="dell:${li}" aria-label="Tirar a linha ${li + 1}">×</button>` : ''}</div>`;
    l.c.forEach((c, ci) => { h += `<div class="comR"><select data-comf="${li}:${ci}:n">${[...new Set([...COMODOS, c.n])].map(o => `<option${o === c.n ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select><input inputmode="decimal" data-comf="${li}:${ci}:w" value="${esc(c.w)}" aria-label="Largura de ${esc(c.n)}"><span class="muted">m</span>${l.c.length > 1 ? `<button class="btn sm" data-comop="delc:${li}:${ci}" aria-label="Tirar ${esc(c.n)}">×</button>` : ''}<button class="btn sm" data-comop="sub:${li}:${ci}" aria-pressed="${!!c.sub}" title="Dividir em frente e fundos com uma parede sem viga">${c.sub ? 'juntar' : 'dividir'}</button></div>`;
      if (c.sub) h += `<div class="comR comS"><span class="muted">atrás</span><select data-comf="${li}:${ci}:sn">${[...new Set([...COMODOS, c.sub.n])].map(o => `<option${o === c.sub.n ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select><input inputmode="decimal" data-comf="${li}:${ci}:sp" value="${esc(c.sub.p)}" aria-label="Fundo de ${esc(c.sub.n)}"><span class="muted">m</span></div><p class="muted comN">${esc(c.n)} fica com ${fmtF(num(c.w) || 0, 2)} × ${fmtF(Math.max(0, (num(l.p) || 0) - (num(c.sub.p) || 0)), 2)} m. A parede entre os dois é divisória: sem viga em cima, assentada no piso.</p>` });
    h += `<div class="comF"><button class="btn sm" data-comop="addc:${li}">+ cômodo</button><span class="muted">soma ${fmtF(t, 2)} m${bad ? ` · ${fmtF(X - t, 2)} m mais curta: casa em L` : ''}</span></div>${bad ? `<div class="comF"><span class="muted">Encostar</span><button class="btn sm${dir ? '' : ' on'}" data-comop="al:${li}:e" aria-pressed="${!dir}">à esquerda</button><button class="btn sm${dir ? ' on' : ''}" data-comop="al:${li}:d" aria-pressed="${dir}">à direita</button><button class="btn sm" data-comop="fit:${li}">Completar até ${fmtF(X, 2)} m</button></div>` : ''}</div>`;
  });
  const emL = tots.some(t => Math.abs(t - X) > 0.005);
  h += `<div class="row" style="margin-top:8px"><button class="btn sm" data-comop="addl">+ linha nos fundos</button><span class="muted">Casa${emL ? ' em L' : ''}: ${fmtF(X, 2)} × ${fmtF(C.L.reduce((s, l) => s + (num(l.p) || 0), 0), 2)} m${emL ? ' (medidas máximas)' : ''}</span></div></div>`;
  return h;
}
function comRefresh() { setTimeout(() => { const w = $('comodosw'); if (w) anchorKeep(w, () => { w.innerHTML = comodosHTML() }) }, 0) }
function comodosGeo() {
  const C = S.f.obra.com; if (!(C && C.on)) return null;
  const tots = C.L.map(comTot), X = +Math.max(...tots).toFixed(3), errs = [];
  C.L.forEach((l, li) => { if (!(num(l.p) >= 1)) errs.push(`Linha ${li + 1}: profundidade mínima de 1 m`); l.c.forEach(c => { if (!(num(c.w) >= 1)) errs.push(`${c.n} (linha ${li + 1}): largura mínima de 1 m`); if (c.sub && !(num(c.sub.p) >= 1 && num(l.p) - num(c.sub.p) >= 1 - 1e-6)) errs.push(`${c.n} / ${c.sub.n} (linha ${li + 1}): cada parte precisa de pelo menos 1 m de fundo`) }) });
  if (errs.length) return { errs };
  const gy = [0]; C.L.forEach(l => gy.push(+(gy[gy.length - 1] + num(l.p)).toFixed(3)));
  const bx = C.L.map((l, li) => { const full = Math.abs(tots[li] - X) <= 0.005, o = full || l.al !== 'd' ? 0 : +(X - tots[li]).toFixed(3), a = [o]; l.c.forEach(c => a.push(+(a[a.length - 1] + num(c.w)).toFixed(3))); if (full) a[a.length - 1] = X; return a });
  // paredes de linhas diferentes quase alinhadas (menos de 30 cm): até 15 cm o app alinha pela linha da frente; acima disso pede para ajustar
  const ref = [], ajust = [];
  bx.forEach((A, j) => A.forEach((x, a) => { const r = ref.find(v => Math.abs(v - x) < 0.3 - 1e-6 && Math.abs(v - x) > 1e-6); if (!r) { ref.push(x); return } if (Math.abs(r - x) <= 0.15 + 1e-6 && a > 0 && a < A.length - 1 && r - A[a - 1] >= 1 - 1e-6 && A[a + 1] - r >= 1 - 1e-6) { ajust.push(`${fmtF(x, 2)} → ${fmtF(r, 2)} m (linha ${j + 1})`); A[a] = r } else return ajust.push(null) }));
  if (ajust.includes(null)) { const j = bx.findIndex(A => A.some(x => ref.some(v => Math.abs(v - x) < 0.3 - 1e-6 && Math.abs(v - x) > 1e-6))); return { errs: [`Na linha ${j + 1} há uma parede a menos de 30 cm de uma parede de outra linha: alinhe as duas (mesma medida) ou afaste pelo menos 30 cm. Os pilares das duas ficariam encostados.`] } }
  if (ajust.length) { C.L.forEach((l, j) => l.c.forEach((c, a) => { c.w = String(+(bx[j][a + 1] - bx[j][a]).toFixed(2)).replace('.', ',') })); save(); comRefresh(); setTimeout(() => toast(`Alinhei paredes quase alinhadas: ${ajust.join('; ')}`), 50) }
  for (let j = 1; j < bx.length; j++) { const A = bx[j], P = bx[j - 1], ov = Math.min(A[A.length - 1], P[P.length - 1]) - Math.max(A[0], P[0]); if (ov < 1 - 1e-6) return { errs: [`A linha ${j + 1} precisa encostar pelo menos 1 m na linha ${j}: mude o lado em que ela encosta ou as larguras`] } }
  return { X, Y: gy[gy.length - 1], gy, bx };
}
function comodosSync(gy, B) {   // a planta foi mexida: as medidas dos cômodos acompanham, os nomes ficam
  const C = S.f.obra.com; if (!(C && C.on)) return;
  C.L = B.map((A, j) => { const old = C.L[j] || C.L[C.L.length - 1] || { c: [] }; return { p: String(+(gy[j + 1] - gy[j]).toFixed(2)).replace('.', ','), al: A[0] > 1e-3 ? 'd' : '', c: A.slice(1).map((x, a) => Object.assign({ n: (old.c[a] || {}).n || 'Cômodo', w: String(+(x - A[a]).toFixed(2)).replace('.', ',') }, (old.c[a] || {}).sub && num(old.c[a].sub.p) <= gy[j + 1] - gy[j] - 1 ? { sub: old.c[a].sub } : {})) } });
  comRefresh();
}
function comSub(o, j, a) { const C = S.f.obra.com; if (!(C && C.on && o.inp && o.inp.com)) return null; const l = C.L[j]; return l && l.c[a] && l.c[a].sub ? l.c[a].sub : null }
function comNome(o, j, a) { const C = S.f.obra.com; if (!(C && C.on && o.inp && o.inp.com)) return ''; const l = C.L[j]; return l && l.c[a] ? l.c[a].n : '' }
function balancosDe(v) {
  const out = [];
  if (v.uso === 'cob' && TELHADO.includes(v.cob) && num(v.beiral) > 0) ({ all: [0, 1, 2, 3], fb: [0, 2], lat: [1, 3], f: [0] }[v.beiralLados] || [0, 1, 2, 3]).forEach(l => out.push({ lado: l, b: num(v.beiral), tipo: 'beiral' }));
  if (v.balLado !== '' && v.balLado !== undefined && num(v.balB) > 0) ({ all: [0, 1, 2, 3], fb: [0, 2], lat: [1, 3] }[v.balLado] || [+v.balLado]).forEach(l => out.push({ lado: l, b: num(v.balB), tipo: 'laje', ponta: num(v.balPonta) || 0 }));
  return out;
}
function vObra() {
  $('ttl').textContent = 'Obra guiada';
  return `<div class="card"><h2 style="margin-bottom:6px">Monte a sua obra</h2><p class="muted" style="margin:0 0 12px">Casa térrea com laje maciça. O app distribui os pilares, calcula a laje, as cintas, os pilares, os baldrames e as sapatas, levando a carga de uma peça para a outra.</p><div id="comodosw">${comodosHTML()}</div><div id="fobra">${formHTML('obra', FO, S.f.obra)}</div>
  <div class="row" style="margin-top:14px"><button class="btn pri" data-calcobra="1">Calcular a obra</button><button class="btn sm" data-demo="1">Ver exemplo 8 × 6 m</button></div>${exNote}</div><div id="ores"></div>`;
}
function calcObra() {
  const v = S.f.obra, bad = [], geo = comodosGeo();
  if (geo && geo.errs) { toast(geo.errs[0]); const el = $('comodos'); if (el) el.scrollIntoView({ block: 'start' }); return }
  if (geo) { v.X = geo.X; v.Y = geo.Y }
  ['X', 'Y', 'vaoMax', 'pd'].forEach(i => { if (!(num(v[i]) > 0)) bad.push(i) });
  document.querySelectorAll('#app .f').forEach(w => w.classList.remove('bad'));
  if (bad.length) { bad.forEach(i => $(`w-obra-${i}`)?.classList.add('bad')); toast('Confira os campos marcados'); return }
  const p = { tipologia: v.tipologia || 'casa', X: num(v.X), Y: num(v.Y), vaoMax: Math.max(2, num(v.vaoMax)), pd: num(v.pd), uso: v.uso, revest: num(v.revest) || 0, parede: num(v.parede) || 0, fck: +(v.fck || S.cfg.fck), caa: +(v.caa || S.cfg.caa), sigma: v.sond ? num(v.sigma) : 0, ...soloP(v), Df: num(v.Df) || 1 };
  if (v.uso === 'cob' && v.cob && v.cob !== 'man') p.cob = v.cob;
  const bal = balancosDe(v); if (bal.length) p.balancos = bal;
  if (v.uso === 'cob' && !TELHADO.includes(v.cob) && num(v.platibanda) > 0) p.platibanda = num(v.platibanda);
  if (v.uso === 'cob' && v.casinha && num(v.casH) > 0) p.casinha = { h: num(v.casH), tel: v.casTel || 'fib', laje: num(v.casL) > 0 ? num(v.casL) - 1 : undefined };
  if (geo) { p.com = 1; const gx = unionX(geo.bx), m = v.malha, same = m && JSON.stringify(m.gy) === JSON.stringify(geo.gy) && JSON.stringify(m.bx || null) === JSON.stringify(sameBands(geo.bx) ? null : geo.bx); v.malha = { key: `${p.X}|${p.Y}|${p.vaoMax}|${p.tipologia}`, gx, gy: geo.gy, rem: same ? m.rem : [], fix: same ? (m.fix || []) : [], bx: sameBands(geo.bx) ? undefined : geo.bx } }
  if (num(v.caixa) > 0) p.caixa = { L: num(v.caixa), laje: v.caixaL !== undefined && v.caixaL !== '' && num(v.caixaL) > 0 ? num(v.caixaL) - 1 : undefined };
  if (p.X > 30 || p.Y > 30) { toast('Use até 30 m de lado'); return }
  const gk = `${p.X}|${p.Y}|${p.vaoMax}|${p.tipologia}`;
  if (v.malha && v.malha.key === gk) Object.assign(p, { gx: v.malha.gx, gy: v.malha.gy, rem: v.malha.rem, fix: v.malha.fix || [], bx: v.malha.bx || undefined }); else delete v.malha;
  const nxy = v.malha ? { nx: v.malha.gx.length - 1, ny: v.malha.gy.length - 1 } : { nx: Math.max(1, Math.ceil(p.X / p.vaoMax - 1e-9)), ny: Math.max(1, Math.ceil(p.Y / p.vaoMax - 1e-9)) };
  if (v.arm && v.armSig === gridSig(p, nxy)) p.arm = v.arm; else { delete v.arm; delete v.armSig }
  $('ores').innerHTML = '<div class="card">Calculando…</div>';
  setTimeout(() => { obraRes = M.obra(p); obraRes.inp = p; obra3DOpen = false; planSel = null; renderObra() }, 30);
}
function renderObra() {
  const o = obraRes; if (!o) return;
  const nF = [...(o.balancos || []).map(B => B.res), ...o.cintas.map(v => v.res), ...o.balds.map(v => v.res), ...o.pilares.map(P => P.res), ...o.pilares.map(P => P.sap), ...o.lajes.map(L => L.res)].filter(r => r.status !== 'ok').length;
  const sapG = {}; o.pilares.forEach(P => { const k = `${fmt(P.sap.dim.A * 100, 0)} × ${fmt(P.sap.dim.B * 100, 0)} × ${fmt(P.sap.dim.h * 100, 0)} cm · Ø ${fmt(P.sap.arm.ax.phi, 1)} c/ ${fmt(P.sap.arm.ax.s, 0)}`; (sapG[k] = sapG[k] || []).push(P.nome) });
  const pilG = {}; o.pilares.forEach(P => { const k = `${P.b} × ${P.h} cm · ${P.res.arm ? P.res.arm.n + ' Ø ' + fmt(P.res.arm.phi, 1) : '–'} · estribo Ø ${P.res.est ? fmt(P.res.est.phit, 1) + ' c/ ' + P.res.est.s : '–'}`; (pilG[k] = pilG[k] || []).push(P.nome) });
  const LR = lajeRep(o), L0 = LR.res, nL = o.lajes.indexOf(LR) + 1;
  const elRow = (nome, r, det) => `<div class="list-i"><span class="dot ${r.status}">${ST[r.status][0]}</span><div><strong>${esc(nome)}</strong>${r.manual ? ' <span class="tag">manual</span>' : ''}<div class="muted">${det}</div></div><button class="btn sm" data-od="${esc(nome)}">Ver</button></div>`;
  let h = stHTML(o.status, o.status === 'pend' ? ' · sapatas aguardam sondagem' : nF ? ` · ${nF} peça(s) com pendência` : '');
  h += `<p class="muted" style="margin:0 0 8px">${esc(o.tipologia.nome)} · vão livre máximo desta tipologia ${fmt(o.tipologia.lim, 1)} m</p>`;
  h += `<div class="note resp"><strong>Antes de construir:</strong> este resultado é um estudo de apoio para orçar e conversar com o profissional. Ele não substitui o projeto estrutural assinado. Um engenheiro civil (ou arquiteto, no que couber) precisa conferir, ajustar e assinar, com ART/RRT, e a fundação depende de sondagem do terreno.</div>`;
  (o.avisos || []).filter(a => !a.apoio).forEach(a => { h += `<div class="st ${a.st}"><i>${ST[a.st][0]}</i><b>${STW[a.st]}</b><span>${esc(a.t)}</span></div>` });
  { const its = []; obraEls(o).forEach(([n, r]) => diagItems(r, n, true).forEach(x => its.push(x))); (o.avisos || []).filter(a => a.st !== 'ok').forEach(a => its.push({ el: 'Obra', c: { g: 'Escopo', t: a.t, st: a.st, causa: 'O vão livre passou do limite que esta tipologia cobre com segurança no app.', fazer: 'Recoloque um pilar, acrescente uma fila de pilares ou escolha outra tipologia.' } }));
    const hard = its.filter(x => !x.warn); if (hard.length || its.length) h += diagBox(hard.slice(0, 12).concat(its.filter(x => x.warn)), hard.length > 12 ? `<p class="muted">Mostrando 12 de ${hard.length} itens. Os demais aparecem em cada peça.</p>` : '', isLocked(o) ? 'Diagnóstico da obra' : 'Obra aprovada, com pontos perto do limite'); h += sugObra(o) }
  const secs = a => { const u = [...new Set(a.map(v => `${v.b} × ${v.h}`))]; return u.length === 1 ? u[0] + ' cm' : u.join(' / ') };
  h += kp([o.semLaje ? ['Cobertura', 'sem laje', o.cob.nome.split(',')[0]] : ['Laje', `${o.hLaje} cm`, `${o.lajes.length} painéis`], ['Cintas', secs(o.cintas), `${o.cintas.length} vigas`], ['Pilares', `${o.pilares.length}`, `${o.pilSec[0]} × ${o.pilSec[1]} cm`], ['Baldrames', secs(o.balds), `parede ${fmt(o.inp.pd, 1)} m`]]);
  if (o.grid.rem.length || S.f.obra.malha) h += `<div class="card"><p style="margin:0">${o.grid.rem.length ? `<strong>${o.grid.rem.length} pilar(es) retirado(s)</strong>: maior vão livre ${fmtF(o.vaoLivreMax, 2)} m. As vigas que passam no vão ficaram mais altas e recebem a viga que chega nelas.` : 'Malha de pilares ajustada à mão.'}</p><button class="btn sm" data-oreset="1" style="margin-top:8px">Voltar à distribuição automática</button></div>`;
  h += plantaObra(o);
  h += `<div class="card"><div class="row" style="justify-content:space-between"><h3>Obra em 3D</h3><button class="btn sm" data-o3d="1">Abrir 3D</button></div><p class="muted" style="margin:4px 0 0">No 3D, toque num pilar para mudar a distância ou retirar o pilar e deixar um vão livre.</p><div id="o3d"></div></div>`;
  h += o.semLaje ? `<div class="card"><h3>Cobertura</h3><div class="list-i"><span class="dot ok">${ST.ok[0]}</span><div><strong>${esc(o.cob.nome)}</strong><div class="muted">${esc(o.cob.desc)} Sem laje de concreto: o telhado apoia nas cintas.</div></div></div></div>` : `<div class="card"><h3>Lajes</h3>${elRow('Lajes', L0, `${o.hLaje} cm · painel mais exigente L${nL} (${fmtF(LR.lx, 2)} × ${fmtF(LR.ly, 2)} m) · x: Ø ${fmt(L0.arm.x.phi, 1)} c/ ${L0.arm.x.s} · y: Ø ${fmt(L0.arm.y.phi, 1)} c/ ${L0.arm.y.s}`)}${o.cob ? `<p class="muted" style="margin:6px 0 0">Cobertura: ${esc(o.cob.nome)} (+${fmtF(o.cob.g, 2)} kN/m²).</p>` : ''}${o.caixa ? `<p class="muted" style="margin:4px 0 0">💧 Caixa d'água de ${o.caixa.L} L sobre L${o.caixa.laje + 1}.</p>` : ''}</div>`;
  if ((o.balancos || []).length) h += `<div class="card"><h3>Beiral e balanços</h3>${o.balancos.map(B => elRow(B.nome, B.res, B.tipo === 'beiral' ? `${fmtF(B.b, 2)} m para fora · ${fmtF(B.eg, 2)} kN/m de telhado na cinta da borda` : B.res.arm ? `${fmtF(B.b, 2)} × ${fmtF(B.Lc, 2)} m · h = ${B.h} cm · em cima Ø ${fmt(B.res.arm.neg[3].phi, 1)} c/ ${B.res.arm.neg[3].s} · distribuição Ø ${fmt(B.res.arm.x.phi, 1)} c/ ${B.res.arm.x.s}` : 'sem laje de dentro para ancorar: não dá para fazer')).join('')}<p class="muted" style="margin:6px 0 0">A cinta da borda e os pilares já foram calculados com esse peso.</p></div>`;
  h += `<div class="card"><h3>Cintas (vigas de cima)</h3>${o.cintas.map(v => elRow(v.nome, v.res, `${v.b} × ${v.h} cm · ${v.res.inf.n} Ø ${fmt(v.res.inf.phi, 1)} embaixo · ${v.res.sup.n} Ø ${fmt(v.res.sup.phi, 1)} em cima · estribo Ø ${fmt(v.res.est.phit, 1)} c/ ${v.res.est.s}`)).join('')}</div>`;
  h += `<div class="card"><h3>Pilares</h3>${Object.entries(pilG).map(([k, n]) => `<p style="margin:6px 0"><strong>${n.join(', ')}</strong><br><span class="muted">${esc(k)}</span></p>`).join('')}<details><summary>Ver cada pilar (${o.pilares.length})</summary>${o.pilares.map(P => elRow(P.nome, P.res, `carga ${fmt(P.Nk, 1)} kN`)).join('')}</details></div>`;
  h += `<div class="card"><h3>Baldrames</h3><details><summary>Ver cada baldrame (${o.balds.length})</summary>${o.balds.map(v => elRow(v.nome, v.res, `${v.res.inf.n} Ø ${fmt(v.res.inf.phi, 1)} embaixo · estribo Ø ${fmt(v.res.est.phit, 1)} c/ ${v.res.est.s}`)).join('')}</details></div>`;
  h += `<div class="card"><h3>Sapatas</h3>${Object.entries(sapG).map(([k, n]) => `<p style="margin:6px 0"><strong>${n.map(x => 'S' + x.slice(1)).join(', ')}</strong><br><span class="muted">${esc(k)}</span></p>`).join('')}<details><summary>Ver cada sapata (${o.pilares.length})</summary>${o.pilares.map(P => elRow('S' + P.nome.slice(1), P.sap, `carga no solo ${fmt(P.Nf, 1)} kN · ${fmt(P.sap.dim.sm, 0)} kPa`)).join('')}</details></div>`;
  h += isLocked(o) ? `<div class="card"><h3>Comprar (barras de 12 m)</h3>${lockCard(o, 'Lista de compra da obra bloqueada')}</div>` : `<div class="card"><h3>Comprar (barras de 12 m)</h3>${o.status === 'pend' ? '<div class="note">Liberado como <b>estimativa</b>: as sapatas dependem da sondagem do solo.</div>' : ''}<div class="bars">${barsBuy(o.pieces, S.marg)}</div>${kp([['Concreto estrutural', `${fmtF(o.conc, 2)} m³`], ['Concreto magro', `${fmtF(o.magro, 2)} m³`], ['Forma', `${fmt(o.forma, 0)} m²`], ['Aço', `${fmt(M.corte(o.pieces).reduce((s, g) => s + g.kg, 0), 0)} kg`]])}</div>`;
  h += `<div id="odet"></div><div class="row">${isLocked(o) ? '<button class="btn full" data-salvaobra="1">Salvar como rascunho reprovado (fora da compra)</button><button class="btn full" disabled title="Bloqueado: há verificação reprovada">🔒 Memorial da obra bloqueado</button>' : '<button class="btn pri full" data-salvaobra="1">Salvar obra na lista</button><button class="btn full" data-memobra="1">Memorial da obra (PDF)</button><button class="btn full" data-pranchaobra="1">Prancha técnica da obra (PDF)</button>'}</div>` + legalHTML();
  $('ores').innerHTML = h;
  bindPlan();
}
function openOd(nome) {
  const el = $('odet'); if (!el) return; let x;
  try { x = obraDetalhe(nome) } catch (e) { el.innerHTML = ''; return }
  const { r, tipo, key } = x; lastRes = r; lastTipo = tipo;
  armCtx = key ? { where: 'obra', tipo, key, nome } : null;
  const canEdit = key && !(tipo === 'pilar' && !r.arm);
  const dg = (r.status !== 'ok' || worstCls(r) === 'warn') ? diagBox(diagItems(r, nome), diagElem(tipo, r), r.status === 'ok' ? 'Perto do limite' : 'Diagnóstico desta peça') + (isLocked(r) ? '<p class="muted">As sugestões para a obra toda ficam acima, em “Como melhorar”.</p>' : '') : '';
  el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3>${esc(nome)}</h3><button class="btn sm" data-odclose="1">Fechar</button></div>${stHTML(r.status)}${dg}${canEdit ? armBar(!!r.manual) + `<div id="armp">${S.armOpen ? armPanel(tipo, r) : ''}</div>` : ''}<div class="seg">${[['resumo', 'Resumo'], ['desenho', 'Desenhos'], ['3d', '3D'], ['verif', 'Verificações'], ['memo', 'Memória']].map(([k, l]) => `<button data-tab="${k}" aria-pressed="${S.tab === k}">${l}</button>`).join('')}</div><div id="tabc"></div></div>`;
  renderTab();
}
function obraDetalhe(nome) {
  const o = obraRes; let r, tipo;
  let key = null;
  if (nome === 'Lajes') { r = lajeRep(o).res; tipo = 'laje' }
  else if (nome === 'Cobertura') { r = lajeRep(o).res; tipo = 'forro' }
  else if (/^Casinha/.test(nome) && o.casinha) { r = o.casinha.res; tipo = 'forro' }
  else if (/^(Balanço|Beiral)/.test(nome)) { const B = (o.balancos || []).find(x => x.nome === nome); r = B.res; tipo = B.tipo === 'laje' && r.arm ? 'laje' : 'forro' }
  else if (nome.startsWith('VC')) { const v = o.cintas.find(v => v.nome === nome); r = v.res; tipo = 'viga'; key = v.key }
  else if (nome.startsWith('VB')) { const v = o.balds.find(v => v.nome === nome); r = v.res; tipo = 'viga'; key = v.key }
  else if (nome.startsWith('P')) { const P = o.pilares.find(x => x.nome === nome); r = P.res; tipo = 'pilar'; r.inp = r.inp || { b: P.b, h: P.h }; key = P.key }
  else { const P = o.pilares.find(x => 'S' + x.nome.slice(1) === nome); r = P.sap; tipo = 'sapata'; key = P.keyS }
  return { r, tipo, key };
}

/* ---------- lista e orçamento ---------- */
function vLista() { return vListaBase() + legalHTML() }
function allSaved() { return S.salvos.map(s => { let r; try { r = s.tipo === 'obra' ? M.obra(s.inp) : s.tipo === 'viga' ? M.viga(s.inp) : s.tipo === 'pilar' ? M.pilar(s.inp) : s.tipo === 'laje' ? M.laje(s.inp) : M.sapata(s.inp) } catch (e) { r = null } return { s, r } }).filter(x => x.r && x.r.pieces) }
function vListaBase() {
  $('ttl').textContent = 'Lista e orçamento';
  const items = allSaved(), obras = [...new Set(items.map(x => x.s.obra))];
  if (!items.length) return `<div class="card"><h2>Nada salvo ainda</h2><p class="muted">Calcule uma peça ou uma obra e toque em “Salvar”. A lista junta tudo e otimiza o corte das barras de 12 m.</p><div class="row"><button class="btn pri" data-go="obra">Montar obra</button><button class="btn" data-go="pecas">Calcular peça</button></div></div>`;
  const sel = S.listaObra && obras.includes(S.listaObra) ? S.listaObra : '*';
  const shown = items.filter(x => sel === '*' || x.s.obra === sel), use = shown.filter(x => !isLocked(x.r)), drafts = shown.length - use.length;
  const pcs = use.flatMap(x => x.r.pieces.map(p => ({ ...p, nm: `${x.s.nome} · ${p.nm}` })));
  const ct = M.corte(pcs), marg = S.marg;
  const conc = use.reduce((s, x) => s + (x.r.conc || 0), 0), forma = use.reduce((s, x) => s + (x.r.forma || 0), 0), magro = use.reduce((s, x) => s + (x.r.magro || 0), 0);
  const kg = ct.reduce((s, g) => s + (g.bars + Math.ceil(g.bars * marg / 100)) * 12 * M.kgm(g.d), 0), kgU = ct.reduce((s, g) => s + g.kgUsed, 0), arame = Math.max(.5, kgU * .02);
  const P = k => num(S.prec[k]) || 0;
  const cost = [['Aço', kg * P('aco')], ['Arame recozido', arame * P('arame')], ['Concreto estrutural', conc * P('conc')], ['Concreto magro', magro * P('magro')], ['Forma (material)', forma * P('forma')], ['Mão de obra: armação', kg * P('moArm')], ['Mão de obra: concretagem', (conc + magro) * P('moConc')], ['Mão de obra: forma', forma * P('moForma')]];
  const tot = cost.reduce((s, c) => s + c[1], 0);
  const pf = (k, l, u) => `<div class="pr"><span>${l}</span><span class="in price"><span>R$</span><input inputmode="decimal" data-prec="${k}" value="${esc(S.prec[k])}" placeholder="0,00" aria-label="${l}"><span>/${u}</span></span></div>`;
  return `<div class="card"><h3>Obras e peças salvas</h3>${obras.length > 1 ? `<div class="seg">${['*', ...obras].map(o => `<button data-lobra="${esc(o)}" aria-pressed="${sel === o}">${o === '*' ? 'Todas' : esc(o)}</button>`).join('')}</div>` : ''}
  ${drafts ? `<div class="note">${drafts} item(ns) reprovado(s) ficam como <b>rascunho</b> e não entram na compra nem no orçamento até passarem.</div>` : ''}${shown.map(x => `<div class="list-i"><span class="dot ${x.r.status}">${ST[x.r.status][0]}</span><div><strong>${esc(x.s.nome)}</strong>${isLocked(x.r) ? ' <span class="tag tagr">rascunho reprovado</span>' : ''}<div class="muted">${esc(x.s.obra)} · ${{ obra: 'Obra completa', viga: 'Viga', pilar: 'Pilar', laje: 'Laje', sapata: 'Sapata' }[x.s.tipo]} · ${new Date(x.s.t).toLocaleDateString('pt-BR')}</div></div><span class="row" style="gap:0">${x.s.tipo !== 'obra' ? `<button class="btn sm" data-abrir="${x.s.id}">Abrir</button>` : `<button class="btn sm" data-abrirobra="${x.s.id}">Abrir</button>`}<button class="x" data-del="${x.s.id}" aria-label="Excluir">Excluir</button></span></div>`).join('')}</div>
  <div class="card"><h3>Comprar (barras de 12 m)</h3><p class="muted">O plano de corte junta todas as peças para aproveitar as sobras.</p><div class="bars">${barsBuy(pcs, marg)}</div>
  ${kp([['Aço', `${fmt(kg, 0)} kg`, `aproveitado ${fmt(kgU, 0)} kg`], ['Arame recozido', `${fmt(arame, 1)} kg`, 'regra prática: 2%'], ['Concreto', `${fmtF(conc, 2)} m³`, magro ? `+ ${fmtF(magro, 2)} m³ magro` : ''], ['Forma', `${fmt(forma, 1)} m²`]])}
  <div class="f" style="max-width:220px"><label for="marg">Margem para perdas</label><div class="in"><input id="marg" inputmode="decimal" value="${esc(String(marg).replace('.', ','))}"><span>%</span></div></div>
  <details><summary>Plano de corte (para o armador)</summary>${cutPlan(pcs)}</details><details><summary>Todas as peças</summary>${pieceTable(pcs)}</details>
  <div class="row" style="margin-top:12px"><button class="btn pri" data-copylista="1">Copiar lista</button><a class="btn wa" id="wa" href="#" target="_blank" rel="noopener">Enviar no WhatsApp</a></div></div>
  <div class="card"><h3>Orçamento com os seus preços</h3><p class="muted">O app não inventa preço: preencha com o que o depósito e a equipe cobram.</p>
  ${pf('aco', 'Aço', 'kg')}${pf('arame', 'Arame', 'kg')}${pf('conc', 'Concreto', 'm³')}${pf('magro', 'Concreto magro', 'm³')}${pf('forma', 'Forma', 'm²')}${pf('moArm', 'MO armação', 'kg')}${pf('moConc', 'MO concretagem', 'm³')}${pf('moForma', 'MO forma', 'm²')}
  <table style="margin-top:12px"><tbody>${cost.filter(c => c[1] > 0).map(c => `<tr><td>${c[0]}</td><td class="n">R$ ${fmtF(c[1], 2)}</td></tr>`).join('')}<tr><td><strong>Total</strong></td><td class="n"><strong style="font-size:22px">R$ ${fmtF(tot, 2)}</strong></td></tr></tbody></table></div>`;
}
function listaTexto() {
  const items = allSaved(), sel = S.listaObra || '*', use = items.filter(x => sel === '*' || x.s.obra === sel), pcs = use.flatMap(x => x.r.pieces);
  const L = ['*LISTA DE FERRAGEM*', ''], ct = M.corte(pcs);
  use.forEach(x => L.push(`• ${x.s.nome} (${x.s.obra})`));
  L.push('', '*Comprar (barras de 12 m):*');
  ct.forEach(g => { const n = g.bars + Math.ceil(g.bars * S.marg / 100); L.push(`- ${n} barras de ${phiTxt(g.d)}: ${fmt(n * 12 * M.kgm(g.d), 1)} kg`) });
  L.push('', `Concreto: ${fmtF(use.reduce((s, x) => s + (x.r.conc || 0), 0), 2)} m³`, '', '*Plano de corte:*');
  ct.forEach(g => { L.push(`${phiTxt(g.d)}:`); g.pat.forEach(p => { const gr = {}; p.c.forEach(c => gr[c] = (gr[c] || 0) + 1); L.push(`  ${p.n}x: ` + Object.entries(gr).sort((a, b) => b[0] - a[0]).map(([c, k]) => `${k} × ${fmtF(c / 100, 2)} m`).join(' + ')) }) });
  if (/^https?:/.test(location.href)) L.push('', 'Calculado em: ' + location.href.split('#')[0]);
  return L.join('\n');
}

/* ---------- mais: biblioteca, testes, configurações ---------- */
function vMais() {
  $('ttl').textContent = 'Biblioteca e ajustes';
  const sec = S.maisTab || 'normas', tabs = [['normas', 'Normas'], ['formulas', 'Fórmulas'], ['glossario', 'Glossário'], ['escopo', 'Escopo'], ['testes', 'Testes'], ['config', 'Ajustes']];
  let h = `<div class="seg">${tabs.map(([k, l]) => `<button data-mt="${k}" aria-pressed="${sec === k}">${l}</button>`).join('')}</div>`;
  if (sec === 'normas') h += `<div class="card"><h3>Normas usadas</h3><table><tbody>${[
    ['ABNT NBR 6118:2023', 'Projeto de estruturas de concreto', 'Materiais, durabilidade (cobrimentos, classe de agressividade), ELU de flexão, cisalhamento (modelos I e II, decalagem aℓ), pilares (momento mínimo, esbeltez, curvatura aproximada, flexão oblíqua), lajes (espessuras, armaduras mínimas, charneiras), ELS de flecha e fissuração, ancoragem e detalhamento.'],
    ['ABNT NBR 6120:2019', 'Ações para o cálculo de estruturas de edificações', 'Peso específico do concreto armado (25 kN/m³) e cargas variáveis por uso.'],
    ['ABNT NBR 6122:2022', 'Projeto e execução de fundações', 'Dimensão mínima da sapata (60 cm), tensão admissível vinda de sondagem, profundidade junto às divisas, lastro.'],
    ['ABNT NBR 8681:2003', 'Ações e segurança nas estruturas', 'Combinações: γg = 1,4 (ou 1,0 favorável), γq = 1,4; ψ1 e ψ2 para serviço.'],
    ['ABNT NBR 7480:2022', 'Aço destinado a armaduras', 'Bitolas comerciais, massa nominal por metro, CA-50 e CA-60.']
  ].map(r => `<tr><td><strong>${r[0]}</strong><br><span class="muted">${r[1]}</span></td><td>${r[2]}</td></tr>`).join('')}</tbody></table><p class="muted">Concretos de C20 a C50 (Grupo I). Acima de C40 o app aplica o fator de fragilidade ηc = (40/fck)^(1/3) da NBR 6118:2023 na resistência de cálculo do concreto. Coeficientes: γc = 1,4; γs = 1,15; γf = 1,4 (1,0 quando favorável). Confira sempre o texto oficial da ABNT.</p></div>`;
  if (sec === 'formulas') h += `<div class="card"><h3>Como o app calcula</h3><ol class="memo">
  <li><strong>Vigas:</strong> método dos deslocamentos com elementos de barra (Euler-Bernoulli), 16 elementos por vão. A carga variável é aplicada vão a vão e a envoltória soma só as parcelas desfavoráveis: é o pior caso de carga alternada em cada ponto.</li>
  <li><strong>Flexão:</strong> bloco retangular 0,85 fcd × 0,8x; x/d ≤ 0,45 (ductilidade); armadura dupla quando passa do limite; As,mín pela tabela 17.3; As + As' ≤ 4% Ac.</li>
  <li><strong>Cisalhamento:</strong> modelo I (θ = 45°): VRd2 = 0,27 αv2 fcd bw d; Vc = 0,6 fctd bw d; Asw/s = (Vsd − Vc)/(0,9 d fywd); ρsw,mín = 0,2 fctm/fywk. Modelo II (30° ≤ θ ≤ 45°): VRd2 = 0,54 αv2 fcd bw d sen²θ cotg θ; Vc1 interpolado entre Vc0 e zero; Asw/s = (Vsd − Vc1)/(0,9 d fywd cotg θ).</li>
  <li><strong>Decalagem:</strong> aℓ = d·Vsd/[2(Vsd − Vc)] entre 0,5d e d (modelo I) ou 0,5 d cotg θ (modelo II); negativos estendidos 0,25ℓ + aℓ + 10φ.</li>
  <li><strong>Opções de ferragem:</strong> cada opção oferecida é recalculada pelo motor completo (ELU e ELS); as que não passam aparecem bloqueadas com o motivo.</li>
  <li><strong>Flecha:</strong> combinação quase permanente (ψ2 = 0,3), inércia equivalente de Branson e fluência αf = Δξ/(1 + 50ρ'), com Δξ = 1,32; limite L/250.</li>
  <li><strong>Fissuras:</strong> wk = menor de φ/(12,5η1)·σs/Es·3σs/fctm e φ/(12,5η1)·σs/Es·(4/ρr + 45), combinação frequente (ψ1 = 0,4).</li>
  <li><strong>Pilares:</strong> M1d,mín = Nd(0,015 + 0,03h); λ1 = (25 + 12,5 e1/h)/αb entre 35 e 90; 2ª ordem pelo pilar-padrão com curvatura aproximada até λ = 90; capacidade calculada pela análise não linear da seção (domínios 2 a 5); flexão oblíqua por (Mx/MRx)^1,2 + (My/MRy)^1,2 ≤ 1.</li>
  <li><strong>Lajes:</strong> placa de Kirchhoff resolvida por diferenças finitas (malha de ~18 divisões no menor vão, ν = 0,2), com bordas apoiadas ou engastadas; reações por charneiras plásticas (45° e 60°); cisalhamento sem estribos por VRd1.</li>
  <li><strong>Sapatas:</strong> área pela tensão admissível com balanços iguais; com momento, σmáx ≤ 1,3 σadm e e ≤ A/6; altura de sapata rígida h ≥ (A − a0)/3 e que comporte a ancoragem do pilar; armadura pela seção S1 (0,15 a0 dentro da face do pilar); compressão diagonal no contorno do pilar.</li>
  <li><strong>Plano de corte:</strong> barras de 12 m pelo método “maior primeiro”, juntando todas as peças da mesma bitola.</li></ol></div>`;
  if (sec === 'glossario') h += `<div class="card"><h3>Glossário</h3><table><tbody>${[['fck', 'Resistência característica do concreto à compressão, em MPa. C25 = 25 MPa.'], ['kN', 'Quilonewton. 1 tonelada-força ≈ 10 kN.'], ['kN·m', 'Momento fletor: força vezes distância.'], ['Vão', 'Distância entre os apoios de uma viga ou laje.'], ['Engaste', 'Apoio que impede a peça de girar (continuidade ou peça presa).'], ['Balanço', 'Parte que avança sem apoio na ponta (marquise, sacada).'], ['Estribo', 'Ferro fechado que abraça as barras e resiste ao cortante.'], ['Cobrimento', 'Distância do ferro até a face do concreto. Protege contra corrosão.'], ['Flecha', 'Quanto a peça desce no meio do vão.'], ['ELU', 'Estado-limite último: ruptura. Usa cargas majoradas.'], ['ELS', 'Estado-limite de serviço: flecha e fissuras no uso normal.'], ['Esbeltez (λ)', 'Quanto o pilar é fino em relação à altura. Pilar esbelto pode flambar.'], ['Sondagem SPT', 'Ensaio do terreno que dá a resistência do solo em cada profundidade.'], ['Transpasse', 'Comprimento em que duas barras se sobrepõem para emendar.'], ['Ancoragem', 'Comprimento que a barra precisa entrar no concreto para não escorregar.'], ['ART', 'Anotação de Responsabilidade Técnica do engenheiro no CREA.']].map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
  if (sec === 'escopo') h += `<div class="card"><h3>O que o app faz e o que não faz</h3><p><strong>Faz:</strong> vigas retangulares de 1 a vários vãos com balanços e uma carga concentrada; pilares retangulares com λ ≤ 90; lajes maciças retangulares apoiadas ou engastadas e balanços; sapatas isoladas centradas ou com momento em uma direção; casa térrea, área gourmet, varanda, salão com vão livre ou layout personalizado, com laje maciça ou só telhado; planta por cômodos, retangular ou em L; beiral do telhado e laje em balanço (marquise, varanda, sacada); caixa d'água sobre a laje; vãos com medidas diferentes em cada trecho (editáveis na planta 2D, no 3D ou digitando), pilares retirados (viga apoiada em viga), armadura editada à mão em cada peça, prancha e memorial em PDF e lista de compra com plano de corte. Sem sondagem, a sapata sai como estimativa pelo tipo de solo informado.</p><p><strong>Não faz (fora do escopo):</strong> escadas, lajes treliçadas e nervuradas, vigas T, pilares com λ > 90, efeitos de vento e estabilidade global (γz), sobrados com mais pavimentos, fundações profundas (estacas, brocas), radier, sapata associada, muros de arrimo, estruturas protendidas, concreto acima de C50, punção em lajes lisas, plantas em U, T ou com cômodo que não ocupa a profundidade toda da linha, paredes quase alinhadas (menos de 30 cm entre elas), estrutura do telhado (tesouras, terças, caibros) e ancoragem contra o vento, tirar um pilar da fila em diagonal.</p><p class="muted">Quando um caso cai fora do escopo, o status fica cinza e não aparece resultado inventado.</p></div>`;
  if (sec === 'testes') { const BM = M.benchmarks(), bok = BM.filter(c => c.pass).length; h += `<div class="card"><h3>Auto-validação: ${bok} de ${BM.length} casos clássicos conferem</h3><p class="muted">O valor esperado é calculado à mão pelas fórmulas da norma, fora do motor, e comparado com o que o motor calcula.</p>${BM.map(c => `<div class="bm"><div class="bmh"><span class="dot ${c.pass ? 'ok' : 'fail'}">${c.pass ? '✓' : '✕'}</span><div><strong>${esc(c.nome)}</strong><small>${esc(c.desc)}</small></div></div><div class="scroll"><table><thead><tr><th>Grandeza</th><th class="n">Esperado</th><th class="n">Motor</th><th></th></tr></thead><tbody>${c.linhas.map(l => `<tr><td>${esc(l.g)}</td><td class="n">${typeof l.esp === 'number' ? fmt(l.esp, 3) + ' ' + (l.un || '') : esc(l.esp)}</td><td class="n">${typeof l.calc === 'number' ? fmt(l.calc, 3) + ' ' + (l.un || '') : esc(l.calc)}</td><td>${l.pass ? '✓' : '✕'}</td></tr>`).join('')}</tbody></table></div><p class="muted" style="margin:4px 0 0">${esc(c.fonte)}</p></div>`).join('')}</div>`; const T = M.testes(), ok = T.filter(t => t.pass).length; h += `<div class="card"><h3>Testes de validação: ${ok} de ${T.length} passaram</h3><p class="muted">O motor é comparado com resultados conhecidos da literatura a cada abertura desta tela.</p><ul class="chk-l">${T.map(t => `<li><span class="dot ${t.pass ? 'ok' : 'fail'}">${t.pass ? '✓' : '✕'}</span><div>${esc(t.nome)}<small>calculado ${fmt(t.val, 5)} · referência ${fmt(t.ref, 5)} · ${esc(t.fonte)}</small></div></li>`).join('')}</ul></div>` }
  if (sec === 'config') h += `<div class="card"><h3>Padrões</h3><div class="fields">
  <div class="f wide"><label for="cfg-fck">Concreto padrão</label><div class="in"><select id="cfg-fck" data-cfg="fck">${FCK.slice(1).map(o => `<option value="${o[0]}"${o[0] == S.cfg.fck ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>
  <div class="f wide"><label for="cfg-caa">Agressividade padrão</label><div class="in"><select id="cfg-caa" data-cfg="caa">${CAAo.slice(1).map(o => `<option value="${o[0]}"${o[0] == S.cfg.caa ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div></div>
  <div class="f wide"><label for="obranome">Nome da obra atual (para salvar peças)</label><div class="in"><input id="obranome" value="${esc(S.obraNome || 'Minha obra')}" maxlength="40"></div></div></div></div>
  <div class="card"><h3>Responsável técnico</h3><p class="muted">Sai no cabeçalho e na assinatura do memorial de cálculo.</p><div class="fields"><div class="f wide"><label for="cfg-resp">Nome</label><div class="in"><input id="cfg-resp" data-cfgt="resp" value="${esc(S.cfg.resp || '')}" maxlength="60"></div></div><div class="f wide"><label for="cfg-crea">Registro CREA/CAU</label><div class="in"><input id="cfg-crea" data-cfgt="crea" value="${esc(S.cfg.crea || '')}" maxlength="30"></div></div></div></div>
  <div class="card"><h3>Cópia de segurança</h3><p class="muted">Os dados ficam só neste aparelho. Copie o texto abaixo para guardar ou passar para outro celular.</p><div class="row"><button class="btn sm" data-backup="1">Copiar cópia de segurança</button><button class="btn sm" data-exportsaas="1">Exportar dados (JSON para sistema)</button></div><div class="f" style="margin-top:12px"><label for="imp">Colar cópia de segurança</label><div class="in"><textarea id="imp" rows="3"></textarea></div></div><div class="row" style="margin-top:8px"><button class="btn sm" data-import="1">Restaurar</button><button class="btn sm" data-wipe="1" style="color:var(--fail);border-color:var(--fail)">Apagar tudo</button></div></div>
  <p class="muted">Motor ${M.VERSION} · NBR 6118:2023 · termos aceitos em ${S.termos ? new Date(S.termos).toLocaleDateString('pt-BR') : '–'}</p>${legalHTML()}`;
  return h;
}

/* ---------- render ---------- */
function render() {
  const v = S.view; let h = '';
  if (v === 'inicio') h = vInicio(); if (v === 'pecas') h = vPecas(); if (v === 'obra') h = vObra(); if (v === 'lista') h = vLista(); if (v === 'mais') h = vMais();
  $('app').innerHTML = h;
  if (v === 'pecas') resultPeca();
  if (v === 'obra' && obraRes) renderObra();
  if (v === 'lista' && $('wa')) $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(listaTexto());
}
async function copy(txt, ok) { let done = false; try { await navigator.clipboard.writeText(txt); done = true } catch (e) { const t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { done = document.execCommand('copy') } catch (x) { } t.remove() } toast(done ? ok : 'Não deu para copiar neste aparelho') }

/* ---------- eventos ---------- */
$('nav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v) });
const app = $('app');
app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) {
    const form = S.view === 'obra' ? 'obra' : S.peca, f = (S.view === 'obra' ? FO : F[form]).find(x => x.id === t.dataset.f);
    S.f[form][t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; if (form === 'viga' && ['vaos', 'b', 'h', 'g', 'q', 'par', 'supE', 'supD', 'fck'].includes(f && f.id)) Object.assign(S.f.viga, { opInf: '', opSup: '', opPele: '' }); if (form === 'laje' && f && f.id !== 'nome') S.f.laje.phiSel = ''; if (form === 'sapata' && ['a0', 'b0', 'Nk', 'Mk', 'sigma', 'sond', 'solo', 'Df', 'fck', 'caa', 'c'].includes(f && f.id)) delete S.f.sapata.arm; if (form === 'pilar' && ['b', 'h', 'L', 'Nk', 'fck'].includes(f && f.id)) S.f.pilar.opPil = ''; save();
    if (f && f.id === 'tipologia') { aplicaTip(t.value); render(); return }
    if (f && (f.t === 's' || f.t === 'c') && (['tipo', 'sond', 'modo'].includes(f.id))) { render(); return }
    if (S.view === 'pecas') { clearTimeout(debT); debT = setTimeout(() => { resultPeca(); if (['lx', 'ly'].includes(t.dataset.f)) { const bx = document.querySelector('.edges .box'); if (bx) bx.textContent = `${fmt(num(S.f.laje.lx) || 0)} × ${fmt(num(S.f.laje.ly) || 0)} m` } }, 280) }
    return;
  }
  if (t.dataset.prec) { S.prec[t.dataset.prec] = t.value; save(); clearTimeout(debT); debT = setTimeout(() => { const id = t.dataset.prec, pos = t.selectionStart; render(); const n = document.querySelector(`[data-prec="${id}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos) } catch (x) { } } }, 600); return }
  if (t.id === 'marg') { const m = num(t.value); S.marg = m >= 0 && m <= 50 ? m : 0; save(); clearTimeout(debT); debT = setTimeout(() => { render(); const n = $('marg'); if (n) { n.focus() } }, 700); return }
  if (t.id === 'obranome') { S.obraNome = t.value; save() }
});
function exportSaaS() {
  const now = new Date().toISOString(), obras = {};
  S.salvos.forEach(s => { const k = s.obra || 'Minha obra'; (obras[k] = obras[k] || []).push(s) });
  const pecas = [];
  const out = { $schema: 'https://apex.app/schema/apex.schema.json', schemaVersion: '1.0.0', exportedAt: now, engine: M.VERSION,
    usuario: { id: null, nome: S.cfg.resp || null, registroProfissional: S.cfg.crea ? { conselho: 'CREA', numero: S.cfg.crea, uf: null } : null, plano: 'free', termosAceitosEm: S.termos || null },
    obras: Object.entries(obras).map(([nome, arr], i) => { const oid = 'obra-' + (i + 1), ob = arr.find(x => x.tipo === 'obra');
      arr.forEach(s => { let r = null; try { r = s.tipo === 'obra' ? M.obra(s.inp) : M[s.tipo](s.inp) } catch (e) { } const g = r && r.pieces ? M.corte(r.pieces) : [];
        pecas.push({ id: s.id, obraId: oid, tipo: s.tipo, nome: s.nome, entradas: s.inp, status: r ? r.status : 'fail', resultado: r ? { concretoM3: +(r.conc || 0).toFixed(4), formaM2: +(r.forma || 0).toFixed(3), acoKg: { CA50: +g.filter(x => x.d > 5).reduce((a, x) => a + x.kg, 0).toFixed(2), CA60: +g.filter(x => x.d <= 5).reduce((a, x) => a + x.kg, 0).toFixed(2) }, planoCorte: g.map(x => ({ bitolaMm: x.d, barras12m: x.bars, kg: +x.kg.toFixed(2), aproveitamento: +(x.kgUsed / Math.max(x.kg, 1e-9)).toFixed(4) })) } : null, criadoEm: new Date(s.t).toISOString() }) });
      return { id: oid, nome, tipologia: ob ? ob.inp.tipologia || 'casa' : 'custom', parametros: { fck: ob ? ob.inp.fck : S.cfg.fck, caa: ob ? ob.inp.caa : S.cfg.caa, solo: ob && ob.inp.sigma ? { tensaoAdmissivelKPa: ob.inp.sigma, fonte: 'sondagem' } : { tensaoAdmissivelKPa: null, fonte: 'sem_sondagem' } }, geometria: ob ? { X: ob.inp.X, Y: ob.inp.Y, peDireito: ob.inp.pd, filasX: ob.inp.gx || null, filasY: ob.inp.gy || null, pilaresRetirados: ob.inp.rem || [] } : null, criadoEm: now } }),
    pecas };
  out.consolidado = out.obras.map(o => { const ps = pecas.filter(p => p.obraId === o.id && p.resultado); return { obraId: o.id, concretoM3: +ps.reduce((a, p) => a + p.resultado.concretoM3, 0).toFixed(3), formaM2: +ps.reduce((a, p) => a + p.resultado.formaM2, 0).toFixed(2), acoKg: { CA50: +ps.reduce((a, p) => a + p.resultado.acoKg.CA50, 0).toFixed(1), CA60: +ps.reduce((a, p) => a + p.resultado.acoKg.CA60, 0).toFixed(1) } } });
  return out;
}
function aplicaTip(id) { const t = M.TIPOLOGIAS.find(x => x.id === id); if (!t) return; const v = S.f.obra; v.tipologia = id; ['uso', 'revest', 'parede', 'vaoMax'].forEach(k => { if (t[k] !== undefined) v[k] = t[k] }); delete v.malha; save() }
app.addEventListener('change', e => { const t = e.target;
  if (t.dataset.comop === 'on') { const v = S.f.obra; if (t.checked) { if (!v.com || !v.com.L) { const m = v.malha; v.com = m && m.gy ? { on: true, L: m.gy.slice(1).map((y, j) => { const A = m.bx ? m.bx[j] : m.gx; return { p: String(+(y - m.gy[j]).toFixed(2)).replace('.', ','), al: A[0] > 1e-3 ? 'd' : '', c: A.slice(1).map((x, a) => ({ n: 'Cômodo', w: String(+(x - A[a]).toFixed(2)).replace('.', ',') })) } }) } : comDef() } v.com.on = true } else if (v.com) v.com.on = false; save(); comRefresh(); const fo = $('fobra'); if (fo) fo.innerHTML = formHTML('obra', FO, v); return }
  if (t.dataset.comf || t.dataset.comp) { const C = S.f.obra.com; if (!C) return; if (t.dataset.comp) C.L[+t.dataset.comp].p = t.value; else { const [li, ci, f] = t.dataset.comf.split(':'), c = C.L[+li].c[+ci]; if (f === 'sn' || f === 'sp') { if (c.sub) c.sub[f.slice(1)] = t.value } else c[f] = t.value } save(); const id = t.dataset.comf || ''; comRefresh(); return }
  if (S.view === 'obra' && t.dataset.f && ['uso', 'cob', 'beiral', 'balLado', 'caixa', 'casinha'].includes(t.dataset.f)) { S.f.obra[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; save(); const fo = $('fobra'); if (fo) anchorKeep(t.closest('.f') ? fo : fo, () => { fo.innerHTML = formHTML('obra', FO, S.f.obra) }); return }
  if (t.dataset.cfg) { S.cfg[t.dataset.cfg] = +t.value; save(); toast('Padrão salvo') } if (t.dataset.f && (t.tagName === 'SELECT' || t.type === 'checkbox')) { const form = S.view === 'obra' ? 'obra' : S.peca; S.f[form][t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; save(); if (t.dataset.f === 'tipologia') { aplicaTip(t.value); render() } else if (['tipo', 'sond'].includes(t.dataset.f)) render(); else if (S.view === 'pecas') resultPeca() }
  if (t.dataset.arm) { armApply(false); return }
  if (t.dataset.vz) { const [ax, i] = t.dataset.vz.split(':'); malhaOp(ax, 'set', +i, t.value); return }
  if (t.dataset.cfgt) { S.cfg[t.dataset.cfgt] = t.value.trim(); save(); toast('Salvo') } });
app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.dataset.f) { e.preventDefault(); const all = [...app.querySelectorAll('input[data-f]:not([type=checkbox]),select[data-f]')].filter(n => n.offsetParent); const i = all.indexOf(e.target); if (all[i + 1]) all[i + 1].focus(); else { e.target.blur(); $('res')?.scrollIntoView() } } });
app.addEventListener('click', async e => {
  const zz = e.target.closest('[data-dgo]'); if (zz && !e.target.closest('button,a')) { const g = document.querySelector(`#diag [data-dgk="${CSS.escape(zz.dataset.dgo)}"]`) || $('diag'); if (g) { g.scrollIntoView({ block: 'center' }); g.classList.add('flash'); setTimeout(() => g.classList.remove('flash'), 1200) } return }
  const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.go) { go(d.go); return }
  if (d.comop && d.comop !== 'on') { const C = S.f.obra.com, [op, a1, a2] = d.comop.split(':'), li = +a1, ci = +a2; if (!C) return;
    if (op === 'addc') C.L[li].c.push({ n: 'Quarto', w: '3' });
    if (op === 'delc') C.L[li].c.splice(ci, 1);
    if (op === 'addl') { const X = Math.max(...C.L.map(comTot)); C.L.push({ p: '3', c: [{ n: 'Quarto', w: String(+X.toFixed(2)).replace('.', ',') }] }) }
    if (op === 'dell') C.L.splice(li, 1);
    if (op === 'al') C.L[li].al = a2 === 'd' ? 'd' : '';
    if (op === 'sub') { const c = C.L[li].c[ci]; if (c.sub) delete c.sub; else c.sub = { n: 'Corredor', p: String(Math.max(1, +((num(C.L[li].p) || 3) / 2).toFixed(2))).replace('.', ',') } }
    if (op === 'fit') { const X = Math.max(...C.L.map(comTot)), l = C.L[li], c = l.c[l.c.length - 1]; c.w = String(+(num(c.w) + X - comTot(l)).toFixed(2)).replace('.', ',') }
    save(); comRefresh(); return }
  if (d.peca) { S.peca = d.peca; S.armOpen = false; save(); if (S.view !== 'pecas') go('pecas'); else render(); return }
  if (d.modo) { S.f[S.peca].modo = d.modo; save(); render(); return }
  if (d.edge) { const v = S.f.laje; v[d.edge] = v[d.edge] === 'e' ? 'a' : 'e'; save(); const bb = b; bb.classList.toggle('e'); bb.textContent = v[d.edge] === 'e' ? 'Engastada' : 'Apoiada'; resultPeca(); return }
  if (d.reset) { S.f[S.peca] = Object.assign({}, DEF[S.peca]); save(); render(); toast('Valores de exemplo'); return }
  if (d.tab) { S.tab = d.tab; save(); document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tab === d.tab)); const tc = $('tabc'); if (tc) tc.style.minHeight = tc.offsetHeight + 'px'; anchorKeep(b.closest('.seg'), renderTab); if (tc) requestAnimationFrame(() => { tc.style.minHeight = '' }); return }
  if (d.sug && lastRes && lastRes.sug) { const s = lastRes.sug, v = S.f[S.peca]; if (s.campo === 'h') v.h = s.valor; else { v.b = s.b; v.h = s.valor } save(); render(); toast('Sugestão aplicada'); return }
  if (d.salvar && lastRes && !lastRes.bad) { S.salvos.push({ id: Date.now() + '' + Math.random().toString(36).slice(2, 6), tipo: S.peca, nome: S.f[S.peca].nome || S.peca, obra: S.obraNome || 'Minha obra', inp: lastRes.inp, form: Object.assign({}, S.f[S.peca]), t: Date.now() }); save(); toast(isLocked(lastRes) ? 'Salvo como rascunho reprovado (fora da compra)' : 'Salvo na lista'); return }
  if (d.calcobra) { calcObra(); return }
  if (d.demo) { S.f.obra = Object.assign({}, DEF.obra, { nome: 'Exemplo 8 × 6 m' }); save(); render(); calcObra(); return }
  if (d.o3d) { o3dY = scrollY; const el = $('o3d'); el.innerHTML = '<div class="v3d" id="v3do"></div><div class="legend3d"><span><i style="background:#ff8a3d"></i>Cintas</span><span><i style="background:#c07a4a"></i>Baldrames</span><span><i style="background:#8d969b"></i>Pilares e sapatas</span><span><i style="background:#d8dcd8"></i>Laje</span></div>'; open3DObra(); return }
  if (d.od) { odY = scrollY; S.armOpen = false; openOd(d.od); $('odet').scrollIntoView({ block: 'start' }); return }
  if (d.odclose) { if (view3) { view3.stop(); view3 = null } $('odet').innerHTML = ''; if (odY !== null) { keepY(odY); odY = null } return }
  if (d.pl) { if (d.pl === 'close') { planSel = null; renderObra(); return } const g = obraRes.grid; let rem = g.rem.slice(), fix = (g.fix || []).slice(); if (d.pl === 'rem') { fix = fix.filter(k => k !== planSel); rem.push(planSel) } else if (rem.includes(planSel)) rem = rem.filter(k => k !== planSel); else fix.push(planSel); commitMalha({ gx: g.gx.slice(), gy: g.gy.slice(), bx: g.bx ? bandsOf(g) : undefined, fix, keysOk: true, rem }, { planSel, sel: planSel }); return }
  if (d.vdiv) { const [ax, i] = d.vdiv.split(':'); malhaOp(ax, 'div', +i); return }
  if (d.vband) { S.vaosBand = !S.vaosBand; S.vaosOpen = true; renderObra(); return }
  if (d.valign) { const g = obraRes.grid; S.vaosBand = false; commitMalha({ gy: g.gy.slice(), bx: bandsOf(g).map(() => bandsOf(g)[0].slice()), rem: g.rem.slice(), fix: [] }, { clearArm: true, planSel: null }); return }
  if (d.vjun) { const [ax, i] = d.vjun.split(':'); malhaOp(ax, 'jun', +i); return }
  if (d.armedit) { S.armOpen = !S.armOpen; const pa = $('armp'); if (pa) pa.innerHTML = S.armOpen && armCtx ? armPanel(armCtx.tipo, lastRes) : ''; b.textContent = S.armOpen ? 'Fechar edição' : 'Editar armadura'; b.setAttribute('aria-expanded', !!S.armOpen); if (S.armOpen && pa) pa.scrollIntoView({ block: 'nearest' }); return }
  if (d.armclose) { S.armOpen = false; const pa = $('armp'); if (pa) pa.innerHTML = ''; const be = document.querySelector('[data-armedit]'); if (be) { be.textContent = 'Editar armadura'; be.setAttribute('aria-expanded', 'false') } return }
  if (d.armauto) { armApply(true); return }
  if (d.oreset) { delete S.f.obra.malha; delete S.f.obra.arm; save(); calcObra(); return }
  if (d.salvaobra && obraRes) { S.salvos.push({ id: Date.now() + '' + Math.random().toString(36).slice(2, 6), tipo: 'obra', nome: S.f.obra.nome || 'Obra', obra: S.f.obra.nome || 'Obra', inp: obraRes.inp, form: Object.assign({}, S.f.obra), t: Date.now() }); save(); toast('Obra salva na lista'); return }
  if (d.del) { S.salvos = S.salvos.filter(s => s.id !== d.del); save(); render(); toast('Excluído'); return }
  if (d.abrir) { const s = S.salvos.find(x => x.id === d.abrir); if (s) { S.peca = s.tipo; S.f[s.tipo] = Object.assign({}, DEF[s.tipo], s.form); save(); go('pecas') } return }
  if (d.abrirobra) { const s = S.salvos.find(x => x.id === d.abrirobra); if (s) { S.f.obra = Object.assign({}, DEF.obra, s.form); save(); go('obra'); calcObra() } return }
  if (d.lobra !== undefined) { S.listaObra = d.lobra; save(); render(); return }
  if (d.copylista) { copy(listaTexto(), 'Lista copiada'); return }
  if (d.sugt) { const i = +d.sugt, el = $(`sgp-${i}`); if (el && el.innerHTML) { el.innerHTML = ''; return } b.disabled = true; b.textContent = 'Calculando…'; setTimeout(() => { sugPreview(i); b.disabled = false; b.textContent = 'Testar esta sugestão' }, 20); return }
  if (d.sugc) { const el = $(`sgp-${d.sugc}`); if (el) el.innerHTML = ''; return }
  if (d.suga) { sugApply(+d.suga); return }
  if (d.godiag) { const g = $('diag'); if (g) g.scrollIntoView({ block: 'start' }); return }
  if (d.dgo) { const g = document.querySelector(`#diag [data-dgk="${CSS.escape(d.dgo)}"]`) || $('diag'); if (g) { g.scrollIntoView({ block: 'center' }); g.classList.add('flash'); setTimeout(() => g.classList.remove('flash'), 1200) } return }
  if (d.copymemo && lastRes) { if (isLocked(lastRes)) { toast('Bloqueado: a peça foi reprovada'); return } copy([`${lastTipo.toUpperCase()} — ${ST[lastRes.status][1]}`, ...lastRes.memo.filter(Boolean), '', ...lastRes.checks.map(c => `[${ST[c.st][1]}] ${c.t}`)].join('\n'), 'Memorial copiado'); return }
  if (d.opinf || d.opsup || d.oppele) { const y = scrollY; if (d.opinf) S.f.viga.opInf = d.opinf; if (d.opsup) S.f.viga.opSup = d.opsup; if (d.oppele) S.f.viga.opPele = d.oppele; save(); resultPeca(); scrollTo(0, y); toast('Equivalência aplicada'); return }
  if (d.opreset) { const y = scrollY; Object.assign(S.f.viga, { opInf: '', opSup: '', opPele: '' }); save(); resultPeca(); scrollTo(0, y); toast('Voltou ao cálculo automático'); return }
  if (d.preset) { const [t, phi, sp] = d.preset.split('|'), y = scrollY; if (t === 'laje') S.f.laje.phiSel = phi === 'auto' ? '' : phi; else if (phi === 'auto') delete S.f.sapata.arm; else S.f.sapata.arm = { phiA: +phi, sA: +sp, phiB: +phi, sB: +sp }; save(); resultPeca(); keepY(y); toast(phi === 'auto' ? 'Cálculo automático' : 'Armadura pronta aplicada'); return }
  if (d.oppil) { S.f.pilar.opPil = d.oppil; save(); resultPeca(); toast('Opção aplicada'); return }
  if (d.memorial && lastRes) { if (isLocked(lastRes)) { toast('Memorial bloqueado: a peça foi reprovada'); return } const nm = $('odet') && $('odet').innerHTML && S.view === 'obra' ? ($('odet').querySelector('h3') || {}).textContent : S.f[lastTipo] && S.f[lastTipo].nome; openMemorial(lastTipo, lastRes, nm); return }
  if (d.prancha && lastRes) { if (isLocked(lastRes)) { toast('Prancha bloqueada: a peça foi reprovada'); return } const nm = $('odet') && $('odet').innerHTML && S.view === 'obra' ? ($('odet').querySelector('h3') || {}).textContent : S.f[lastTipo] && S.f[lastTipo].nome; openMemorial(lastTipo, lastRes, nm, 'prancha'); return }
  if (d.pranchaobra && obraRes) { if (isLocked(obraRes)) { toast('Prancha bloqueada: a obra tem verificação reprovada'); return } openMemorial('obra', obraRes, S.f.obra.nome, 'prancha'); return }
  if (d.memobra && obraRes) { if (isLocked(obraRes)) { toast('Memorial bloqueado: a obra tem verificação reprovada'); return } openMemorial('obra', obraRes, S.f.obra.nome); return }
  if (d.exportsaas) { const blob = new Blob([JSON.stringify(exportSaaS(), null, 2)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'apex-dados.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500); toast('Arquivo gerado'); return }
  if (d.print) { try { window.print() } catch (x) { toast('Use o menu do navegador para imprimir') } return }
  if (d.mt) { S.maisTab = d.mt; render(); return }
  if (d.backup) { copy(JSON.stringify({ apex: M.VERSION, f: S.f, cfg: S.cfg, prec: S.prec, salvos: S.salvos }), 'Cópia copiada. Guarde em um lugar seguro.'); return }
  if (d.import) { try { const o = JSON.parse($('imp').value); if (!o.apex) throw 0; Object.assign(S, { f: o.f || S.f, cfg: o.cfg || S.cfg, prec: o.prec || S.prec, salvos: o.salvos || [] }); save(); toast('Restaurado'); render() } catch (x) { toast('Texto inválido') } return }
  if (d.wipe) { if (b.dataset.armed) { localStorage.removeItem('apex7'); location.reload(); return } b.dataset.armed = 1; b.textContent = 'Toque de novo para apagar'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Apagar tudo' } }, 4000); return }
});
addEventListener('popstate', e => { const v = (e.state && e.state.v) || location.hash.slice(1) || 'inicio'; if (VIEWS[v] && v !== S.view) go(v, false, true) });
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== S.view) go(v, false, true) });
try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }) } catch (e) { }
const h0 = location.hash.slice(1); if (VIEWS[h0]) S.view = h0;
try { history.replaceState({ v: S.view }, '') } catch (e) { }
renderNav(); render(); termos();
})();
