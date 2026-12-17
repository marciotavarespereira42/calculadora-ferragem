// ================= KIT: ferramentas extras =================
const TI={
inicio:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 15 16 5l12 10"/><path d="M7 13v14h18V13"/><path d="M13 27v-8h6v8"/></svg>',
comprar:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 5h4l3 15h15l3-10H9"/><circle cx="12" cy="26" r="2"/><circle cx="23" cy="26" r="2"/></svg>',
projeto:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="3" width="22" height="26" rx="2"/><path d="M10 10h12M10 15h12M10 20h7"/></svg>',
emenda:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 13h17M12 19h17"/><path d="M12 9v14M20 9v14" stroke-width="1.4" stroke-dasharray="2 2"/></svg>',
estribo:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="8" y="4" width="16" height="24" rx="2"/><path d="M8 9l5 5M13 4l-3 3"/></svg>',
cobrimento:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="24" height="20" rx="1"/><rect x="9" y="11" width="14" height="10" rx="1" stroke-dasharray="3 2"/><path d="M4 16h5"/></svg>',
checklist:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8h15M13 16h15M13 24h15"/><path d="m3 8 2 2 4-4M3 16l2 2 4-4M3 24l2 2 4-4"/></svg>',
cinta:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="26" height="8" rx="1"/><path d="M4 23q12 6 24 0" stroke-dasharray="2 2"/><path d="M6 19l-3 5h6zM26 19l-3 5h6z"/></svg>',
bitolas:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="16" r="3"/><circle cx="17" cy="16" r="4.5"/><circle cx="26" cy="16" r="2"/></svg>'
};
const TOOLS=[
 ['inicio','Início',''],
 ['cinta','Verificar cinta','Diz se a cinta ou viga aguenta, explica o porquê e o que melhorar. Com diagrama de momento e 3D.'],
 ['comprar','Comprar aço','Quantas barras de 12 m comprar, peso, plano de corte e lista pronta para o WhatsApp.'],
 ['projeto','Ler projeto','Explica linhas como “N1 – 3 Ø 10,0 C=444” e soma o aço do quadro de ferros.'],
 ['emenda','Emendas','Traspasse, ancoragem, gancho e pino de dobra para cada bitola.'],
 ['estribo','Estribo','Medida do estribo, comprimento de corte, dobra e quantidade.'],
 ['cobrimento','Cobrimento','Cobrimento certo para o lugar da obra e o espaçador que você deve comprar.'],
 ['checklist','Checklist','Conferência antes de concretar, com relatório para o WhatsApp.'],
 ['bitolas','Bitolas','Peso por metro e por barra, área de aço e conversão de kg em barras.']
];
const GUIA={
 comprar:'Na hora de comprar, confira a bitola e o tipo de aço (CA-50 ou CA-60): veja <b>Tipos de aço</b> no Guia.',
 projeto:'Para entender a prancha inteira, use o bônus <b>Como Ler um Projeto Estrutural</b>.',
 emenda:'Por que a emenda tem esse tamanho e como conferir na obra: <b>Emendas, ganchos e ancoragens</b> no Guia.',
 estribo:'Como o estribo trabalha em pilares e vigas: capítulos <b>Pilares passo a passo</b> e <b>Vigas sem mistério</b> do Guia.',
 cobrimento:'Por que o cobrimento protege o aço e como garantir isso: <b>Cobrimento e espaçadores</b> no Guia.',
 checklist:'Cada item explicado, com os <b>12 erros mais comuns em 3D</b>, está no Guia.'
};
const guide=t=>GUIA[t]?`<div class="guide"><span aria-hidden="true">📘</span><div>${GUIA[t]}</div></div>`:'';

const TDEF={
 projeto:{txt:'N1 – 3 Ø 10,0 C=444\n2 N2 Ø 8,0 C=420\n24 N3 Ø 5,0 c/15 C=86',mult:'1',nome:'Viga V1'},
 emenda:{tipo:'tr',d:'10',aco:'auto',fck:'25',pos:'baixo',h:'30',pct:'50',gancho:false},
 estribo:{b:'15',h:'30',c:'3',d:'5',g:'135',L:'4',s:'15',q:'1'},
 cobrimento:{caa:'2',peca:'viga',seco:false,rig:false,qtd:''},
 checklist:{obra:'',peca:'',tipo:'tudo',on:{}},
 bitolas:{d:'10',kg:'100',n:'10'},
 cinta:{L:'3,5',sup:'aa',b:'14',h:'30',par:'2,8',g:'0',q:'0',a_lt:'0',a_le:'12',a_lu:'res',a_lr:true,a_l1:'0',a_l2:'0',a_tt:'0',a_t1:'0',a_t2:'0',a_tb:'0',a_cx:'0',a_cn:'2',p_on:true,p_b:'14',p_h:'30',p_H:'2,8',p_n:'4',p_phi:'10',p_phit:'5',p_s:'12',p_nc:'2',p_solo:'',fck:'25',caa:'2',nInf:'2',phiInf:'10',nSup:'2',phiSup:'8',phit:'5',s:'15',vis:'2d'}
};
st.t=store.t||{};for(const k in TDEF){st.t[k]=Object.assign({},TDEF[k],st.t[k]||{});if(k==='checklist')st.t[k].on=Object.assign({},(store.t&&store.t[k]&&store.t[k].on)||{})}
st.view=store.view||'inicio';

const tval=(t,k)=>st.t[t][k];
function TF(t,k,l,u,h,o={}){
 const id=`t-${t}-${k}`,v=tval(t,k);
 if(o.chk)return `<label class="chk"><input type="checkbox" id="${id}" data-t="${t}" data-k="${k}"${v?' checked':''}> ${l}</label>`;
 const inner=o.sel?`<select id="${id}" data-t="${t}" data-k="${k}">${o.sel.map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(b)}</option>`).join('')}</select>`
  :`<input id="${id}" data-t="${t}" data-k="${k}" ${o.text?'maxlength="40"':'inputmode="decimal" autocomplete="off"'} enterkeyhint="next" value="${esc(String(v).replace(o.text?'':'.',o.text?'':','))}"${o.ph?` placeholder="${esc(o.ph)}"`:''}>`;
 return `<div class="f${o.wide?' wide':''}" id="w-${id}"><label for="${id}">${l}</label><div class="in">${inner}${u?`<span>${u}</span>`:''}</div>${h?`<small>${h}</small>`:''}</div>`;
}
const BITSEL=(max,short)=>BIT.filter(b=>!max||b[0]<=max).map(b=>[b[0],short?nomeD(b[0]):`${nomeD(b[0])} · ${b[2]}`]);
const ceilCm=mm=>Math.ceil(mm/10-1e-9);
const badF=(t,ks)=>{document.querySelectorAll(`#f-${t} .f`).forEach(w=>w.classList.remove('bad'));ks.forEach(k=>$(`w-t-${t}-${k}`)?.classList.add('bad'))};

// ---------- 1. Ler a linha do projeto ----------
function parseLinha(line){
 let s=' '+line.replace(/[øØΦφ⌀ϕ]/g,'Ø').replace(/\bphi\b/ig,'Ø')+' ';const o={raw:line.trim(),notes:[]};let m;
 m=s.match(/C\s*=\s*(\d+(?:[.,]\d+)?)/i);
 if(m){const v=num(m[1]);if(/[.,]/.test(m[1])&&v<20){o.C=v*100;o.notes.push('O comprimento parece estar em metros: considerei '+fmt(v)+' m.')}else o.C=v;s=s.replace(m[0],' ')}
 else if(/C\s*=\s*VAR|CORR/i.test(s)){o.vari=true;s=s.replace(/C\s*=\s*VAR\w*\.?|CORR\w*\.?/i,' ')}
 m=s.match(/c\s*\/\s*(\d+(?:[.,]\d+)?)/i);if(m){o.s=num(m[1]);s=s.replace(m[0],' ')}
 m=s.match(/Ø\s*(\d+(?:[.,]\d+)?)/);if(m){o.d=num(m[1]);s=s.replace(m[0],' ')}
 m=s.match(/N\s*[º°]?\s*(\d+)/i);if(m){o.N=m[1];s=s.replace(m[0],' ')}
 if(o.d===undefined&&o.N!==undefined){const t=s.match(/^\s*[–—\-:]?\s*(\d+(?:[.,]\d+)?)\s+(\d+)\s+(\d+(?:[.,]\d+)?)/);
  if(t){o.d=num(t[1]);o.q=+t[2];if(o.C===undefined)o.C=num(t[3]);o.tab=true;s=''}}
 if(o.q===undefined){m=s.match(/(\d+)\s*[xX×]?/);if(m){o.q=+m[1];s=s.replace(m[0],' ')}}
 return o;
}
const isCA60=d=>d<6.3;
function linhaInfo(o,mult){
 const out={li:[],err:'',pc:null};
 if(o.d===undefined||!(o.d>0)){out.err='Não achei a bitola. Ela vem depois do símbolo Ø, como em Ø 10,0.';return out}
 const known=BIT.find(b=>Math.abs(b[0]-o.d)<.05);const d=known?known[0]:o.d;
 if(o.N!==undefined)out.li.push(`<b>N${esc(o.N)}</b> é o nome (a posição) desta barra no projeto. Toda barra N${esc(o.N)} é igual: mesma bitola, mesmo comprimento, mesmo formato.`);
 if(o.q)out.li.push(`<b>${o.q}</b> é a quantidade: são ${o.q} barra${o.q>1?'s':''} iguais em cada peça.`);
 else out.li.push(o.s?'A quantidade não apareceu. Ela costuma vir antes do N (ex.: 15 N2). Sem ela, conte pelo espaçamento no desenho.':'A quantidade não apareceu na linha. Confira no desenho ou no quadro de ferros.');
 out.li.push(`<b>Ø ${fmtF(d,1)}</b> é a bitola: barra de ${nomeD(d)}, aço ${d===6.3?'CA-50 (ou CA-60, confira no projeto)':isCA60(d)?'CA-60':'CA-50'}.${known?'':' Essa bitola não é comum: confira se não é erro de digitação.'}`);
 if(o.s)out.li.push(`<b>c/${fmt(o.s,1)}</b> é o espaçamento: uma barra a cada ${fmt(o.s,1)} cm, medido de centro a centro. Em estribo, é a distância entre um estribo e o outro.`);
 if(o.C){out.li.push(`<b>C=${fmt(o.C,1)}</b> é o comprimento de corte de cada barra: ${fmtF(o.C/100,2)} m, já contando as dobras e os ganchos.`);
  if(o.C>BARCM)out.li.push('<b>Atenção:</b> é maior que a barra de 12 m. Vai precisar de emenda: confira no projeto onde ela pode ser feita e use a ferramenta Emendas.')}
 else if(o.vari)out.li.push('<b>C variável</b> (ou corrido): cada barra tem um comprimento diferente. Veja as medidas no desenho do projeto.');
 else out.li.push('O comprimento (C=) não apareceu. Sem ele não dá para somar o aço desta linha.');
 o.notes.forEach(n=>out.li.push(n));
 if(o.q&&o.C){const q=o.q*mult,tm=q*o.C/100,kg=tm*kgm(d);const per=o.C<=BARCM?Math.floor(BARCM/Math.ceil(o.C)):0;
  out.tot=`${fmt(q,0)} barra${q>1?'s':''} × ${fmtF(o.C/100,2)} m = <b>${fmt(tm,2)} m</b> · <b>${fmt(kg,1)} kg</b>`+(per?` · cabem ${per} por barra de 12 m (sobra ${fmt((BARCM-per*Math.ceil(o.C))/100,2)} m)`:'');
  out.pc={nm:(o.N!==undefined?'N'+o.N:'Linha')+(o.s?' c/'+fmt(o.s,1):''),d,len:o.C/100,qty:q}}
 return out;
}
function projetoPieces(txt,mult){const pcs=[],rows=[];for(const line of String(txt||'').split(/\n/)){if(!/\d/.test(line))continue;const o=parseLinha(line),info=linhaInfo(o,mult);rows.push({o,info});if(info.pc)pcs.push(info.pc)}return {pcs,rows}}
const multOf=v=>{const m=num(v);return m>=1?Math.round(m):1};
function formProjeto(){
 $('f-projeto').innerHTML=`<div class="fields">${TF('projeto','nome','Nome da peça','', '',{text:1,wide:1})}
 <div class="f wide"><label for="t-projeto-txt">Linhas do projeto (uma por linha)</label><textarea id="t-projeto-txt" data-t="projeto" data-k="txt" spellcheck="false" autocapitalize="characters">${esc(tval('projeto','txt'))}</textarea>
 <small>Pode escrever do seu jeito: N1 3Ø10 C=444, 3 N1 ø 10.0 C = 444… Também aceita a tabela do quadro de ferros: N1 10,0 3 444 (posição, bitola, quantidade e comprimento em cm).</small></div>
 ${TF('projeto','mult','Quantas peças iguais a esta?','un','Ex.: o projeto mostra uma viga, mas são 4 vigas iguais.')}</div>
 <div class="row" style="margin-top:14px"><button class="btn" type="button" id="pjEx">Ver exemplo</button><button class="btn" type="button" id="pjClr">Apagar</button></div>${guide('projeto')}`;
}
function resProjeto(){
 const mult=multOf(tval('projeto','mult')),{pcs,rows}=projetoPieces(tval('projeto','txt'),mult);
 if(!rows.length){$('r-projeto').innerHTML='<h2>O que quer dizer</h2><p class="muted">Digite ou cole as linhas do projeto ao lado.</p>';return}
 let h='<h2>O que quer dizer</h2>';
 for(const {o,info} of rows)h+=`<div class="pl${info.err?' bad':''}"><h3>${o.N!==undefined?`<em>N${esc(o.N)}</em>`:''}<span style="font-size:17px;font-family:Barlow,sans-serif;font-weight:600">${esc(o.raw)}</span></h3>${info.err?`<p class="err" style="margin:8px 0 0">${info.err}</p>`:`<ul>${info.li.map(x=>`<li>${x}</li>`).join('')}</ul>${info.tot?`<p style="margin:8px 0 0">${info.tot}</p>`:''}`}</div>`;
 if(pcs.length){const opt=optimize(pcs),kg=opt.reduce((s,g)=>s+withMarg(g.bars)*BAR*kgm(g.d),0),liq=pcs.reduce((s,p)=>s+p.len*p.qty*kgm(p.d),0);
  h+=`<h3 style="margin-top:16px">Para comprar${mult>1?` (${mult} peças iguais)`:''}</h3><div class="buy">${buyRows(opt)}</div>
  <div class="tot"><div><small>Aço das barras</small><strong>${fmt(liq,1)} kg</strong></div><div><small>Comprando barras de 12 m</small><strong>${fmt(kg,1)} kg</strong></div><div><small>Arame recozido</small><strong>${fmt(Math.max(.5,liq*.02),1)} kg</strong></div></div>
  <button class="btn pri full" id="pjAdd" type="button">+ Adicionar à lista de compras</button>
  <details><summary>Plano de corte das barras de 12 m</summary>${cutPlan(opt)}</details>
  <p class="muted" style="margin:10px 0 0">Inclui ${fmt(st.marg,0)}% de margem para perdas (ajuste na lista de compras). Margem aplicada arredondando para barra inteira: em pedidos pequenos a sobra pode passar de ${fmt(st.marg,0)}%.</p>`}
 $('r-projeto').innerHTML=h;
}

// ---------- 2. Emenda, ancoragem e gancho (NBR 6118:2023, 9.3 a 9.5) ----------
const A0T=[['20','até 20% (1 em cada 5)',1.2],['25','25% (1 em cada 4)',1.4],['33','33% (1 em cada 3)',1.6],['50','50% (metade)',1.8],['100','mais da metade',2.0]];
function acoDe(v){const d=num(v.d);return v.aco==='auto'?(isCA60(d)?'60':'50'):v.aco}
function ancor(v){
 const d=num(v.d),fck=num(v.fck),aco=acoDe(v),ca60=aco==='60';
 const eta1=ca60?1.4:2.25,fyd=(ca60?600:500)/1.15;
 const h=num(v.h),boa=v.pos!=='cima'||(h-4<=30);
 const eta2=boa?1:.7,eta3=d<32?1:(132-d)/100,fctd=.7*.3*Math.pow(fck,2/3)/1.4,fbd=eta1*eta2*eta3*fctd;
 const lb=Math.max(d/4*fyd/fbd,25*d);
 return {d,fck,aco,boa,fbd,lb};
}
function emendaRes(v,a){
 const {d,lb}=a;
 if(v.tipo==='tr'){const r=A0T.find(x=>x[0]===String(v.pct))||A0T[3],a0=r[2];return {mm:Math.max(a0*lb,.3*a0*lb,15*d,200),a0,lab:'Emenda por traspasse (barra tracionada)'}}
 if(v.tipo==='co')return {mm:Math.max(lb,.6*lb,15*d,200),lab:'Emenda por traspasse (barra comprimida)'};
 const al=v.gancho?.7:1;return {mm:Math.max(al*lb,.3*lb,10*d,100),al,lab:'Ancoragem'+(v.gancho?' com gancho':' reta')};
}
function dobras(d,aco){
 const pino=d<20?(aco==='60'?6:5):8;const D=pino*d;
 const o={pino,D,p90:8*d,perna90:8*d+D/2+d,p45:4*d,p180:2*d};
 if(d<=12.5){o.ep=d<=10?3:4;o.eD=o.ep*d;o.e135=Math.max(5*d,50);o.e90=Math.max(10*d,70)}
 return o;
}
function formEmenda(){
 const v=st.t.emenda;
 $('f-emenda').innerHTML=`<div class="fields">
 ${TF('emenda','tipo','O que você vai fazer','','',{wide:1,sel:[['tr','Emendar barras de viga ou laje'],['co','Emendar barras de pilar'],['an','Ancorar a ponta no apoio']]})}
 ${TF('emenda','d','Bitola','','',{sel:BITSEL(25,1)})}
 ${TF('emenda','fck','Concreto (fck)','','Está no projeto e na nota do concreto.',{sel:[20,25,30,35,40,45,50].map(x=>[x,'C'+x])})}
 ${TF('emenda','pos','Onde fica a barra','','',{wide:1,sel:[['baixo','Embaixo (viga, laje, sapata)'],['cima','Em cima (negativo)'],['pilar','Em pé (pilar)']]})}
 ${v.pos==='cima'?TF('emenda','h','Altura da peça','cm','A barra de cima pega menos no concreto quando fica a mais de 30 cm do fundo.'):''}
 ${v.tipo==='tr'?TF('emenda','pct','Barras emendadas no mesmo lugar','','Quanto mais emendas juntas, maior tem que ser cada uma.',{wide:1,sel:A0T.map(x=>[x[0],x[1]])}):''}
 ${v.tipo==='an'?TF('emenda','gancho','A ponta tem gancho (dobra)','','',{chk:1}):''}
 ${TF('emenda','aco','Tipo de aço','','Até 6 mm costuma ser CA-60. Acima disso, CA-50.',{sel:[['auto','Pela bitola'],['50','CA-50 (nervurado)'],['60','CA-60 (entalhado)']],wide:1})}
 </div>${guide('emenda')}`;
}
function resEmenda(){
 const v=st.t.emenda,a=ancor(v),r=emendaRes(v,a),cm=ceilCm(r.mm),dob=dobras(a.d,a.aco);
 const kgm2=kgm(a.d);
 let h=`<h2>${r.lab}</h2><div class="big"><b>${cm} cm</b><span>${v.tipo==='an'?'de ancoragem, medidos a partir da face do apoio':'de barra passando uma por cima da outra'}<small>≈ ${fmt(cm*10/a.d,0)} vezes a bitola · Ø ${fmtF(a.d,1)} mm · C${a.fck} · aço CA-${a.aco}</small></span></div>`;
 h+=draw2(v,cm);
 h+='<ul style="padding-left:20px;margin:10px 0">';
 h+=`<li>Aderência ${a.boa?'<b>boa</b>':'<b>ruim</b> (barra de cima a mais de 30 cm do fundo): o comprimento fica maior'}.</li>`;
 if(v.tipo==='tr')h+=`<li><b>Desencontre as emendas.</b> A norma considera no mesmo lugar as emendas que se cruzam ou cujas pontas ficam a menos de ${ceilCm(.2*r.mm)} cm uma da outra (20% da emenda).</li><li>As barras emendadas ficam encostadas ou com no máximo ${fmt(4*a.d/10,1)} cm entre elas (4 vezes a bitola).</li>`;
 if(v.tipo==='co')h+=`<li>Em pilar, prenda as barras emendadas com estribos em toda a emenda.</li><li>Se o projeto disser que o pilar tem tração, ou der outro valor de espera, <b>vale o projeto</b>.</li>`;
 if(v.tipo==='an')h+=v.gancho?`<li>Gancho só vale para reduzir se o concreto em volta do gancho tiver pelo menos ${fmt(3*a.d/10,1)} cm (3 vezes a bitola).</li>`:`<li>Com gancho na ponta, esse comprimento pode cair para ${ceilCm(Math.max(.7*a.lb,.3*a.lb,10*a.d,100))} cm.</li>`;
 h+=`<li>Peso: cada emenda de ${cm} cm gasta ${fmt(cm/100*kgm2,2)} kg a mais de aço.</li></ul>`;
 h+=`<h3>Dobras desta bitola</h3><div class="kv">
 <div>Pino de dobra (diâmetro do pino)</div><div>${fmt(dob.D/10,1)} cm · ${dob.pino}Ø</div>
 <div>Gancho em ângulo reto (90°): ponta reta</div><div>${fmt(dob.p90/10,1)} cm</div>
 <div>Perna do gancho de 90°, medida por fora</div><div>${ceilCm(dob.perna90)} cm</div>
 <div>Gancho de 135° (45° por dentro): ponta reta</div><div>${fmt(dob.p45/10,1)} cm</div>
 <div>Gancho de 180° (meia-volta): ponta reta</div><div>${fmt(dob.p180/10,1)} cm</div></div>`;
 if(dob.ep)h+=`<p class="muted">Se esta bitola for usada como estribo: pino de ${fmt(dob.eD/10,1)} cm (${dob.ep}Ø), ponta de ${fmt(dob.e135/10,1)} cm no gancho de 135° e ${fmt(dob.e90/10,1)} cm no de 90°.</p>`;
 h+=`<details><summary>Tabela rápida: todas as bitolas (C${a.fck})</summary><div class="scroll"><table><thead><tr><th>Bitola</th><th class="n">Emenda tração</th><th class="n">Emenda pilar</th><th class="n">Ancoragem reta</th></tr></thead><tbody>${BIT.filter(b=>b[0]<=25).map(b=>{const vv={...v,d:b[0],aco:'auto'},aa=ancor(vv);const tr=emendaRes({...vv,tipo:'tr'},aa),co=emendaRes({...vv,tipo:'co'},aa),an=emendaRes({...vv,tipo:'an',gancho:false},aa);return `<tr><td>${nomeD(b[0])}</td><td class="n">${ceilCm(tr.mm)} cm</td><td class="n">${ceilCm(co.mm)} cm</td><td class="n">${ceilCm(an.mm)} cm</td></tr>`}).join('')}</tbody></table></div>
 <p class="muted">Emenda de tração com ${(A0T.find(x=>x[0]===String(v.pct))||A0T[3])[1]} das barras emendadas no mesmo lugar, aderência ${a.boa?'boa':'ruim'}, aço pela bitola. Bom para imprimir e deixar na obra.</p></details>`;
 h+=`<p class="muted" style="margin:12px 0 0">Cálculo pela NBR 6118:2023 (itens 9.3 a 9.5), considerando que a barra trabalha no limite (a favor da segurança). Se o projeto der outro comprimento, <b>vale o projeto</b>.</p>`;
 $('r-emenda').innerHTML=h;
}
function draw2(v,cm){
 const W=360,H=110,S='var(--steel)';let s='';
 if(v.tipo==='an'){s+=`<rect x="20" y="16" width="70" height="80" fill="var(--conc)" rx="2"/><text x="55" y="60" text-anchor="middle" style="font-size:12px">apoio</text>`;
  s+=`<line x1="90" x2="340" y1="56" y2="56" stroke="${S}" stroke-width="5" stroke-linecap="round"/><line x1="90" x2="${v.gancho?40:30}" y1="56" y2="56" stroke="${S}" stroke-width="5" stroke-linecap="round"/>${v.gancho?`<path d="M40 56 q-12 0 -12 12 v18" fill="none" stroke="${S}" stroke-width="5" stroke-linecap="round"/>`:''}`;
  s+=`<path d="M30 30 H90" stroke="var(--acc)" stroke-width="2"/><path d="M30 25 v10 M90 25 v10" stroke="var(--acc)" stroke-width="2"/><text x="60" y="22" text-anchor="middle">${cm} cm</text>`}
 else{s+=`<line x1="20" x2="230" y1="48" y2="48" stroke="${S}" stroke-width="5" stroke-linecap="round"/><line x1="130" x2="340" y1="62" y2="62" stroke="${S}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  s+=`<path d="M130 88 H230 M130 82 v12 M230 82 v12" stroke="var(--acc)" stroke-width="2"/><text x="180" y="106" text-anchor="middle">${cm} cm</text><path d="M130 30 v50 M230 30 v50" stroke="var(--mut)" stroke-dasharray="3 3"/>`}
 return `<svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Desenho da ${v.tipo==='an'?'ancoragem':'emenda'}">${s}</svg>`;
}

// ---------- 3. Estribo ----------
function estriboCalc(v){
 const x={};for(const k in v)x[k]=num(v[k]);const err=[];
 ['b','h','c'].forEach(k=>{if(!(x[k]>0))err.push(k)});const d=x.d;
 const a=(x.b-2*x.c)*10,b=(x.h-2*x.c)*10; // medidas externas do estribo em mm
 if(!err.length&&(a<40||b<40))err.push('c');
 if(err.length)return {err};
 const ep=d<=10?3:4,D=ep*d,rc=D/2+d/2,p=v.g==='90'?Math.max(10*d,70):Math.max(5*d,50);
 const ap=a-d,bp=b-d,loop=2*(ap+bp)-8*rc;
 const mm=loop+(v.g==='90'?2.5:3)*Math.PI*rc+2*p;
 const corte=ceilCm(mm);
 const o={a,b,D,ep,p,corte,err:[]};
 if(x.L>0&&x.s>0){o.n=Math.floor((x.L*100-2*x.c)/x.s)+1;o.q=x.q>=1?Math.round(x.q):1;o.tot=o.n*o.q;o.kg=o.tot*corte/100*kgm(d)}
 else if(x.L>0||x.s>0){if(!(x.L>0))o.err.push('L');if(!(x.s>0))o.err.push('s')}
 return o;
}
function formEstribo(){
 $('f-estribo').innerHTML=`<div class="grp">Tamanho da peça (pilar, viga, baldrame)</div><div class="fields">
 ${TF('estribo','b','Largura','cm')}${TF('estribo','h','Altura','cm','No pilar, o outro lado.')}
 ${TF('estribo','c','Cobrimento','cm','Do estribo até a forma. Veja a ferramenta Cobrimento.')}
 ${TF('estribo','d','Bitola do estribo','','',{sel:BITSEL(10,1)})}
 ${TF('estribo','g','Tipo de gancho','','O de 135° fica com a ponta virada para dentro (45°) e é obrigatório em pilar. O de 90° nunca pode ser usado com barra lisa.',{wide:1,sel:[['135','135° (o padrão)'],['90','90° (só em viga)']]})}</div>
 <div class="grp">Quantidade (opcional)</div><div class="fields">
 ${TF('estribo','L','Comprimento','m','Da viga, ou altura do pilar.')}${TF('estribo','s','Espaçamento (c/)','cm','Está no projeto: c/15 = a cada 15 cm.')}
 ${TF('estribo','q','Peças iguais','un')}</div>${guide('estribo')}`;
}
function resEstribo(){
 const v=st.t.estribo,o=estriboCalc(v);badF('estribo',o.err);
 if(o.err.length&&!o.a){$('r-estribo').innerHTML=`<h2>Estribo</h2><p class="err" style="margin-top:12px">${o.err.includes('c')?'O cobrimento não cabe na peça: confira largura, altura e cobrimento.':'Confira os campos em vermelho: use números maiores que zero.'}</p>`;return}
 const d=num(v.d);
 let h=`<h2>Estribo pronto: ${fmt(o.a/10,1)} × ${fmt(o.b/10,1)} cm</h2>
 <div class="big"><b>${o.corte} cm</b><span>de comprimento de corte de cada estribo<small>Ø ${fmtF(d,1)} mm · gancho de ${v.g}° · medida por fora ${fmt(o.a/10,1)} × ${fmt(o.b/10,1)} cm</small></span></div>
 ${drawEstribo(o,v.g)}
 <div class="kv"><div>Medida do estribo pronto (por fora)</div><div>${fmt(o.a/10,1)} × ${fmt(o.b/10,1)} cm</div>
 <div>Ponta reta de cada gancho</div><div>${fmt(o.p/10,1)} cm</div>
 <div>Pino de dobra (diâmetro)</div><div>${fmt(o.D/10,1)} cm · ${o.ep}Ø</div>`;
 if(o.n)h+=`<div>Estribos em cada peça</div><div>${o.n}</div>${o.q>1?`<div>Total (${o.q} peças)</div><div>${o.tot}</div>`:''}<div>Aço dos estribos</div><div>${fmt(o.kg,1)} kg</div>`;
 h+='</div>';
 if(o.n){const opt=optimize([{nm:'Estribo',d,len:o.corte/100,qty:o.tot}]);h+=`<div class="buy">${buyRows(opt)}</div><button class="btn pri full" id="esAdd" type="button">+ Adicionar à lista de compras</button>`}
 else if(o.err.length)h+='<p class="err">Para contar os estribos, preencha o comprimento da peça e o espaçamento.</p>';
 h+=`<p class="muted" style="margin:12px 0 0">Comprimento medido no eixo da barra, com as curvas das dobras e os dois ganchos (NBR 6118:2023, item 9.4.6). Na prática, faça um estribo de teste, confira a medida e só depois corte o resto.</p>`;
 $('r-estribo').innerHTML=h;
}
function drawEstribo(o,g){
 const W=360,H=230,sc=Math.min(150/o.a,170/o.b),w=o.a*sc,h=o.b*sc,x=(W-w)/2-40,y=(H-h)/2,S='var(--steel)',r=Math.max(4,Math.min(10,o.D*sc));
 let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${S}" stroke-width="5"/>`;
 const pl=Math.min(30,Math.max(14,o.p*sc));
 s+=g==='90'?`<path d="M${x+r} ${y} l0 ${pl}" stroke="${S}" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y+r} l${pl} 0" stroke="${S}" stroke-width="5" stroke-linecap="round"/>`
  :`<path d="M${x+r*.6} ${y+r*.6} l${pl*.7} ${pl*.7}" stroke="${S}" stroke-width="5" stroke-linecap="round"/><path d="M${x+r*1.6} ${y+r*.2} l${pl*.55} ${pl*.85}" stroke="${S}" stroke-width="5" stroke-linecap="round"/>`;
 s+=`<text x="${x+w/2}" y="${y+h+20}" text-anchor="middle">${fmt(o.a/10,1)} cm</text><text x="${x-10}" y="${y+h/2}" text-anchor="middle" transform="rotate(-90 ${x-10} ${y+h/2})">${fmt(o.b/10,1)} cm</text>`;
 s+=`<text x="${x+w+20}" y="${y+18}">Corte: ${o.corte} cm</text><text x="${x+w+20}" y="${y+40}" style="fill:var(--mut)">gancho ${g}°</text><text x="${x+w+20}" y="${y+60}" style="fill:var(--mut)">ponta ${fmt(o.p/10,1)} cm</text>`;
 return `<svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Desenho do estribo">${s}</svg>`;
}

// ---------- 4. Cobrimento (NBR 6118:2023, tabelas 6.1, 7.1 e 7.2) ----------
const CAA=[['1','Zona rural, ou peça sempre embaixo d’água'],['2','Cidade (área urbana)'],['3','Perto do mar, ou área industrial'],['4','Respingos de maré, ou indústria química']];
const CNOM={laje:[20,25,35,45],viga:[25,30,40,50],pilar:[25,30,40,50],solo:[30,30,40,50]};
const CMIN=['C20','C25','C30','C40'],ACM=['0,65','0,60','0,55','0,45'],CAAN=['I (fraca)','II (moderada)','III (forte)','IV (muito forte)'];
const ESP=[15,20,25,30,35,40,45,50];
const PECAS=[['laje','Laje'],['viga','Viga ou cinta (fora do solo)'],['pilar','Pilar'],['solo','Em contato com o solo (sapata, bloco, baldrame)']];
function cobCalc(v){
 let k=num(v.caa)-1;const base=k;const brando=v.seco&&v.peca!=='solo'&&k>=1;if(brando)k--;
 let c=CNOM[v.peca][k];if(v.rig)c-=5;
 const esp=ESP.find(e=>e>=c)||c;
 const cl=v.peca==='laje'?'m²':'m';const rule=v.peca==='laje'?4:v.peca==='viga'?6:v.peca==='pilar'?4:4;
 return {k,base,brando,c,esp,cl,rule};
}
function formCob(){
 const v=st.t.cobrimento;
 $('f-cobrimento').innerHTML=`<div class="fields">
 ${TF('cobrimento','caa','Onde fica a obra','','',{wide:1,sel:CAA})}
 ${TF('cobrimento','peca','Tipo de peça','','',{wide:1,sel:PECAS})}
 ${v.peca!=='solo'?TF('cobrimento','seco','Peça dentro de casa, em lugar seco, com reboco e pintura (sala, quarto, cozinha, banheiro)','','',{chk:1}):''}
 ${TF('cobrimento','rig','O projeto pede controle rigoroso de medidas (tolerância de 5 mm)','','',{chk:1})}
 ${TF('cobrimento','qtd',v.peca==='laje'?'Área da laje (opcional)':v.peca==='solo'?'Área das sapatas ou comprimento do baldrame (opcional)':'Comprimento total das peças (opcional)',v.peca==='laje'?'m²':v.peca==='solo'?'m² ou m':'m','Para estimar quantos espaçadores comprar.')}
 </div>${guide('cobrimento')}`;
}
function resCob(){
 const v=st.t.cobrimento,o=cobCalc(v),q=num(v.qtd);
 let h=`<h2>Cobrimento mínimo</h2><div class="big"><b>${fmt(o.c/10,1)} cm</b><span>entre o aço (inclusive o estribo) e a forma<small>Classe de agressividade ${CAAN[o.k]}${o.brando?`, uma abaixo da ${CAAN[o.base].split(' ')[0]} por ser peça interna e seca`:''}</small></span></div>
 <div class="kv"><div>Espaçador para comprar</div><div>${fmt(o.esp/10,1)} cm</div>
 <div>Concreto mínimo</div><div>${CMIN[o.k]} (fck ${CMIN[o.k].slice(1)} MPa)</div>
 <div>Relação água/cimento máxima</div><div>${ACM[o.k]}</div>
 <div>Brita (tamanho máximo)</div><div>até ${fmt(1.2*o.c,0)} mm${1.2*o.c>=25?' (brita 1 ou 2)':' (brita 1)'}</div>`;
 if(q>0){const n=Math.ceil(q*o.rule*1.1);h+=`<div>Espaçadores (estimativa)</div><div>${n} un</div>`}
 h+='</div><ul style="padding-left:20px;margin:10px 0">';
 h+=`<li>Use espaçador de plástico ou de argamassa, nunca pedaço de tijolo, madeira ou pedra.</li><li>O cobrimento também não pode ser menor que a bitola da barra mais grossa da peça.</li>`;
 if(v.peca==='solo')h+='<li>Antes da armação, faça um lastro de concreto magro de pelo menos 5 cm no fundo da vala.</li>';
 if(v.peca==='laje')h+='<li>Na face de cima de laje que vai receber contrapiso e piso, o projeto pode usar cobrimento menor (mínimo 1,5 cm). Siga o projeto.</li>';
 if(v.rig)h+='<li>A redução de 5 mm só vale se o projeto pedir e se as medidas forem conferidas com rigor na obra.</li>';
 if(q>0)h+=`<li>Estimativa de obra (não é regra da norma): ${o.rule} espaçadores por ${o.cl}, mais 10% de sobra.</li>`;
 h+=`</ul><p class="muted" style="margin:0">Valores das tabelas 6.1, 7.1 e 7.2 da NBR 6118:2023 para concreto armado. Se o projeto pedir mais, <b>vale o projeto</b>.</p>`;
 $('r-cobrimento').innerHTML=h;
}

// ---------- 5. Checklist ----------
const CK=[
 ['g','Forma e escoramento',[
  ['f1','Forma no prumo, no nível e nas medidas do projeto'],
  ['f2','Forma limpa (sem serragem, pregos, papel ou água parada)','Desmoldante só na forma, sem sujar o aço.'],
  ['f3','Forma travada e escoras firmes, apoiadas em base firme'],
  ['f4','Frestas vedadas, para a nata do concreto não vazar']]],
 ['g','Armação (todas as peças)',[
  ['a1','Bitolas e quantidades iguais ao projeto (N1, N2… conferidos)','Use a ferramenta Ler projeto.'],
  ['a2','Aço limpo: sem óleo, barro, tinta ou ferrugem solta'],
  ['a3','Espaçadores em todas as faces, na medida do cobrimento','Use a ferramenta Cobrimento.'],
  ['a4','Nenhuma barra encostando na forma ou no chão'],
  ['a5','Emendas no tamanho certo e desencontradas','Use a ferramenta Emendas.'],
  ['a6','Ganchos e dobras como no projeto'],
  ['a7','Amarração firme: a armação não se mexe ao pisar ou ao vibrar']]],
 ['pilar','Pilares',[
  ['p1','Esperas (arranques) no comprimento certo e no lugar certo'],
  ['p2','Estribos no espaçamento do projeto, inclusive na região da emenda'],
  ['p3','Estribos com gancho de 135° travando as barras de canto'],
  ['p4','Armação no prumo e no eixo do gabarito']]],
 ['viga','Vigas e baldrames',[
  ['v1','Barras de baixo e de cima no lugar certo (não estão invertidas)'],
  ['v2','Estribos no espaçamento certo (mais juntos perto dos pilares, se o projeto pedir)'],
  ['v3','Pontas das barras ancoradas dentro do pilar ou do apoio'],
  ['v4','Armadura de pele nas vigas com 60 cm ou mais de altura']]],
 ['laje','Lajes',[
  ['l1','Malha de baixo apoiada em espaçadores, não no fundo da forma'],
  ['l2','Armadura negativa (de cima) no lugar, levantada com caranguejos'],
  ['l3','Caminho de tábuas para ninguém pisar na negativa'],
  ['l4','Eletrodutos e caixas presos, sem amassar a armação; furos e passagens previstos']]],
 ['fund','Fundação',[
  ['s1','Fundo da vala limpo e firme, com lastro de concreto magro'],
  ['s2','Arranques dos pilares travados e no eixo certo'],
  ['s3','Medidas da sapata ou do bloco iguais ao projeto']]],
 ['g','Antes de lançar o concreto',[
  ['c1','Engenheiro ou responsável conferiu e liberou'],
  ['c2','Concreto pedido com o fck do projeto (confira na nota)'],
  ['c3','Vibrador funcionando e equipe combinada'],
  ['c4','Cura programada: molhar por pelo menos 7 dias']]]
];
const ckGroups=t=>CK.filter(g=>g[0]==='g'||t==='tudo'||g[0]===t);
function formCk(){
 const v=st.t.checklist;
 let h=`<div class="fields">${TF('checklist','obra','Obra','', '',{text:1,ph:'Ex.: Casa do Sr. João'})}${TF('checklist','peca','Peça conferida','', '',{text:1,ph:'Ex.: Laje do térreo'})}
 ${TF('checklist','tipo','Mostrar itens de','','',{wide:1,sel:[['tudo','Todas as peças'],['pilar','Pilar'],['viga','Viga ou baldrame'],['laje','Laje'],['fund','Fundação']]})}</div>`;
 for(const [,t,its] of ckGroups(v.tipo)){h+=`<div class="ck-g">${t}</div>`;for(const [id,l,sm] of its)h+=`<label class="ck${v.on[id]?' on':''}"><input type="checkbox" data-ck="${id}"${v.on[id]?' checked':''}><span>${l}${sm?`<small>${sm}</small>`:''}</span></label>`}
 $('f-checklist').innerHTML=h+guide('checklist');
}
function ckState(){const v=st.t.checklist,its=ckGroups(v.tipo).flatMap(g=>g[2].map(i=>[g[1],...i]));const ok=its.filter(i=>v.on[i[1]]);return {its,ok,pend:its.filter(i=>!v.on[i[1]])}}
function ckText(){const v=st.t.checklist,{its,ok,pend}=ckState();const L=['*CHECKLIST ANTES DE CONCRETAR*'];if(v.obra)L.push('Obra: '+v.obra);if(v.peca)L.push('Peça: '+v.peca);L.push('Data: '+new Date().toLocaleDateString('pt-BR'),'',`Conferidos: ${ok.length} de ${its.length}`);
 if(pend.length){L.push('','*Pendências:*');pend.forEach(i=>L.push('⚠️ '+i[2]))}else L.push('','✅ Tudo conferido.');
 L.push('','*Conferido:*');ok.forEach(i=>L.push('✅ '+i[2]));return L.join('\n')}
let ckConfirm=false;
function resCk(){
 const {its,ok,pend}=ckState(),p=its.length?Math.round(100*ok.length/its.length):0;
 let h=`<h2>${pend.length?'Ainda falta conferir':'Tudo conferido'}</h2><div class="big"><b>${ok.length}/${its.length}</b><span>itens conferidos<small>${p}% da lista</small></span></div><div class="bar"><i style="width:${p}%"></i></div>`;
 if(pend.length)h+=`<h3 style="margin-top:12px">Pendências (${pend.length})</h3><ul style="padding-left:20px;margin:6px 0">${pend.slice(0,40).map(i=>`<li>${esc(i[2])}</li>`).join('')}</ul><p class="muted">Não concrete com pendência. Resolva ou peça a liberação do engenheiro.</p>`;
 else h+='<p>Pode chamar o responsável para liberar a concretagem.</p>';
 h+=`<div class="row" style="margin-top:14px"><button class="btn pri" id="ckCopy" type="button">Copiar relatório</button><a class="btn wa" id="ckWa" href="https://wa.me/?text=${encodeURIComponent(ckText())}" target="_blank" rel="noopener">Enviar no WhatsApp</a><button class="btn" id="ckClr" type="button">${ckConfirm?'Toque de novo para limpar':'Nova conferência'}</button></div>`;
 $('r-checklist').innerHTML=h;
}

// ---------- 6. Bitolas ----------
function formBit(){
 $('conv').innerHTML=TF('bitolas','d','Bitola','','',{sel:BITSEL(0,1)})+TF('bitolas','kg','Peso','kg')+TF('bitolas','n','Barras de 12 m','un');
}
function resBit(){
 const v=st.t.bitolas,d=num(v.d),kg=num(v.kg),n=num(v.n),pb=kgm(d)*BAR;let h='<div class="kv">';
 if(kg>0)h+=`<div>${fmt(kg,1)} kg de ${nomeD(d)}</div><div>${fmt(kg/pb,1)} barras (${Math.ceil(kg/pb-1e-9)} para comprar)</div>`;
 if(n>0)h+=`<div>${fmt(n,0)} barra${n>1?'s':''} de ${nomeD(d)}</div><div>${fmt(n*pb,1)} kg</div>`;
 h+=`<div>Cada barra de 12 m</div><div>${fmt(pb,2)} kg</div></div>`;
 $('convRes').innerHTML=h;
}

// ---------- 7. Verificar viga ou cinta (motor de cálculo NBR 6118, sem alterações) ----------
const Mo=window.Motor||{};
const SUPV={aa:['a','a'],ea:['e','a'],ee:['e','e'],bal:['e','l']};
const SUPN={aa:'Apoiada nas duas pontas',ea:'Engastada numa ponta e apoiada na outra',ee:'Engastada nas duas pontas',bal:'Balanço (presa numa ponta, solta na outra)'};
const PAREDE_KN=1.8; // kN/m por metro de altura de parede (= 180 kgf/m² de parede)
function vgInput(v){
 const x={};for(const k in v)x[k]=num(v[k]);const bad=[];
 if(!(x.L>=.5))bad.push('L');if(!(x.b>0))bad.push('b');if(!(x.h>0))bad.push('h');if(!(x.nInf>=1))bad.push('nInf');if(!(x.s>0))bad.push('s');
 ['par','g','q','nSup'].forEach(k=>{if(String(v[k]).trim()!==''&&!(x[k]>=0))bad.push(k)});
 if(bad.length)return {bad};
 const g=(x.par>0?x.par*PAREDE_KN:0)+(x.g>0?x.g:0),q=x.q>0?x.q:0;
 const p={spans:[x.L],sup:SUPV[v.sup]||SUPV.aa,b:x.b,h:x.h,fck:+v.fck,caa:+v.caa,gAdd:[g],q:[q],P:[],psi1:.4,psi2:.3,modelo:'I',theta:45,phiPorta:8,modo:'ver',
  ver:{nInf:Math.round(x.nInf),phiInf:+v.phiInf,nSup:Math.round(x.nSup>0?x.nSup:0)||2,phiSup:+v.phiSup,phiPorta:8,phit:+v.phit,s:x.s}};
 return {p,g,q};
}
function vgRun(v){
 const I=vgInput(v);if(I.bad)return I;
 let r,rd,sug;
 try{r=Mo.viga(I.p)}catch(e){return {err:'Não foi possível calcular com esses dados. Confira as medidas.'}}
 if(r.err&&!r.checks.length)return {err:r.err};
 if(r.status!=='ok'){try{rd=Mo.viga({...I.p,modo:'dim'});if(rd.status!=='ok'&&rd.status!=='pend')sug=Mo.sugerir('viga',{...I.p,modo:'dim'})}catch(e){}}
 return {...I,r,rd,sug};
}
function vgSugestoes(o){
 const {r,rd,sug,p}=o,S=[],L=p.spans[0],bal=p.sup.includes('l');
 const fails=r.checks.filter(c=>c.st==='fail'),has=re=>fails.some(c=>re.test(c.t));
 const AsInf=r.inf.As;
 if(has(/^Flexão positiva|^Armadura mínima|^Ductilidade/)||(bal&&has(/^Flexão negativa/))){
  if(rd&&rd.status!=='fail'&&rd.inf){const main=bal?rd.sup:rd.inf,cur=bal?r.sup:r.inf;S.push(`<b>Aumente o aço ${bal?'de cima':'de baixo'}:</b> use ${main.n} Ø ${fmtF(main.phi,1).replace(',0','')} mm (${fmtF(main.As,2)} cm²). Hoje são ${cur.n} Ø ${fmtF(cur.phi,1).replace(',0','')} mm = ${fmtF(cur.As,2)} cm², faltam ${fmtF(Math.max(0,main.As-cur.As),2)} cm².`)}
  else{const req=r.flex&&(bal?r.flex.AsReqNeg:r.flex.AsReqPos),cur=bal?r.sup.As:AsInf;S.push(`<b>Aumente o aço ${bal?'de cima':'de baixo'}</b>: mais barras ou uma bitola maior. Hoje são ${fmtF(cur,2)} cm²`+(Number.isFinite(req)&&req>cur?`, e o momento pede ${fmtF(req,2)} cm² (faltam ${fmtF(req-cur,2)} cm²).`:'.')+(sug?' Só aço não basta: veja a altura abaixo.':''))}}
 if(!bal&&has(/^Flexão negativa/)&&rd&&rd.sup)S.push(`<b>Barras de cima:</b> nas pontas engastadas, use ${rd.sup.n} Ø ${fmtF(rd.sup.phi,1).replace(',0','')} mm.`);
 if(has(/^Estribos|^Biela|^Compressão diagonal|^Espaçamento dos estribos|^Diâmetro do estribo/)&&rd&&rd.est)S.push(`<b>Estribos:</b> use Ø ${fmtF(rd.est.phit,1).replace(',0','')} mm a cada ${rd.est.s} cm.`);
 if(has(/^Biela|^Compressão diagonal/))S.push('<b>O concreto não aguenta o cortante:</b> aumente a largura ou a altura da peça. Só aumentar o estribo não resolve.');
 if(sug)S.push(`<b>Aumente a ${sug.campo==='h'?'altura':'seção'}:</b> com ${sug.txt} a peça passa. Aumentar a altura costuma ser mais eficiente do que engrossar o ferro, porque aumenta o braço de alavanca.`);
 else if(rd&&rd.status==='fail')S.push('<b>A seção é pequena demais para esse vão e essa carga</b>, mesmo com mais aço. É preciso mudar a peça.');
 const hL=bal?p.h/(L*100)<1/5:p.h/(L*100)<(p.sup[0]==='e'&&p.sup[1]==='e'?1/15:1/12);
 if(hL&&fails.length&&!sug)S.push(`<b>Altura baixa para o vão:</b> ${p.h} cm para ${fmt(L,2)} m. Como regra de pré-dimensionamento, a altura costuma ficar perto de ${bal?'1/5':'1/10 a 1/12'} do vão (${Math.ceil(L*100/(bal?5:11)/5)*5} cm).`);
 if(!bal&&L>5&&fails.length)S.push('<b>Vão longo:</b> se a arquitetura permitir, um pilar no meio do vão divide o momento por cerca de 4.');
 if(bal&&L>1.5&&fails.length)S.push('<b>Balanço longo:</b> encurte o balanço ou crie um apoio na ponta.');
 if(has(/cabem|^Espaçamento entre barras|camada/))S.push('<b>Barras apertadas:</b> risco de bicheira (o concreto não passa entre as barras). Use menos barras de bitola maior, ou distribua em duas camadas, e confira a brita.');
 if(has(/^Flecha/))S.push('<b>Flecha acima do limite:</b> aumentar a altura é o que mais reduz a flecha. Concreto mais forte ajuda um pouco.');
 if(has(/apoio de extremidade|chegam ao apoio/))S.push('<b>Ancoragem:</b> a barra de baixo não tem espaço para ancorar no apoio. Use gancho na ponta ou um apoio (pilar) mais largo.');
 return S;
}
// ---------- Ajudante de cargas (laje, telhado e caixa d'água → kN/m na cinta) ----------
// Pesos por m²: valores do motor (NBR 6120:2019: E.USOS, E.COBERTURAS, E.caixaPeso). Laje treliçada: valores aproximados de catálogo.
const AJ_TREL={tc:[[12,1.6],[16,1.9],[20,2.3],[25,2.9]],te:[[12,1.1],[16,1.3],[20,1.5],[25,1.9]]};
const AJ_LT=[['0','Não tem laje em cima'],['mac','Laje maciça (só concreto)'],['tc','Laje treliçada com lajota cerâmica'],['te','Laje treliçada com isopor (EPS)']];
const AJ_TT=[['0','Não tem telhado'],['col','Telha cerâmica (colonial, portuguesa, romana)'],['fib','Telha de fibrocimento ou metálica']];
function ajCalc(v){
 const M=window.Motor||{},x=k=>{const n=num(v[k]);return n>0?n:0},L=num(v.L),o={g:0,q:0,li:[]};
 const uso=(M.USOS||[]).find(u=>u.id===v.a_lu)||{q:1.5},cob=id=>((M.COBERTURAS||[]).find(c=>c.id===id)||{g:0}).g,qCob=((M.USOS||[]).find(u=>u.id==='cob')||{q:1}).q;
 const laje=v.a_lt!=='0',tel=v.a_tt!=='0';
 if(laje){const fx=(x('a_l1')+x('a_l2'))/2;let pp,nm;
  if(v.a_lt==='mac'){const e=x('a_le');pp=25*e/100;nm=`laje maciça de ${fmt(e,0)} cm: ${fmtF(pp,2)} kN/m²`}
  else{const T=AJ_TREL[v.a_lt],e=x('a_le'),r=T.reduce((a,b)=>Math.abs(b[0]-e)<Math.abs(a[0]-e)?b:a);pp=r[1];nm=`laje treliçada de ${r[0]} cm (${v.a_lt==='tc'?'lajota cerâmica':'isopor'}): ${fmtF(pp,2)} kN/m²`}
  const rv=v.a_lr?1.0:0,tl=tel?cob(v.a_tt==='col'?'colL':'emb'):0,qq=tel?qCob:uso.q;
  o.g+=(pp+rv+tl)*fx;o.q+=qq*fx;
  o.li.push(`Laje: faixa de ${fmt(fx,2)} m (metade de ${fmt(x('a_l1'),2)} m + metade de ${fmt(x('a_l2'),2)} m) × (${nm}${rv?' + piso e reboco 1,00':''}${tl?` + telhado em cima ${fmtF(tl,2)}`:''}) = <b>${fmtF((pp+rv+tl)*fx,2)} kN/m</b> fixa e ${fmtF(qq,2)} × ${fmt(fx,2)} = <b>${fmtF(qq*fx,2)} kN/m</b> de uso${tel?' (laje com telhado: só manutenção)':''}.`)}
 else if(tel){const fx=(x('a_t1')+x('a_t2'))/2+x('a_tb'),gT=cob(v.a_tt);o.g+=gT*fx;o.q+=qCob*fx;
  o.li.push(`Telhado: faixa de ${fmt(fx,2)} m (metade de ${fmt(x('a_t1'),2)} m + metade de ${fmt(x('a_t2'),2)} m${x('a_tb')?` + beiral de ${fmt(x('a_tb'),2)} m`:''}) × ${fmtF(gT,2)} kN/m² (telha, madeiramento e forro leve) = <b>${fmtF(gT*fx,2)} kN/m</b> fixa e ${fmtF(qCob,2)} × ${fmt(fx,2)} = <b>${fmtF(qCob*fx,2)} kN/m</b> de manutenção.`)}
 const cx=num(v.a_cx);if(cx>0&&L>0){const W=(M.caixaPeso?M.caixaPeso(cx):10*cx/1000+.5),n=Math.max(1,Math.round(num(v.a_cn))||1),P=W/n,w=2*P/L;o.g+=w;
  o.li.push(`Caixa d'água de ${fmt(cx,0)} L cheia: ${fmtF(W,2)} kN (≈ ${fmt(W*100,0)} kg) dividida por ${n} ${n>1?'cintas ou vigas':'cinta'} = ${fmtF(P,2)} kN nesta cinta. Considerada no pior lugar (meio do vão): equivale a <b>${fmtF(w,2)} kN/m</b>.`)}
 o.g=Math.round(o.g*100)/100;o.q=Math.round(o.q*100)/100;return o;
}
function formAjuda(v){
 const sel=(k,l,o,h)=>TF('cinta',k,l,'',h||'',{wide:1,sel:o});
 return `<details class="adv aj" id="ajBox"${v.a_open?' open':''}><summary>🧮 Não sabe o peso? Calcule aqui: laje, telhado e caixa d’água</summary>
 <div class="ajx"><b>Qual medida colocar?</b> Só a faixa que se apoia <b>nesta cinta</b>, nunca a casa toda. A laje ou o telhado se apoia nesta cinta e na parede ou viga do outro lado, e cada uma segura mais ou menos a metade.<br><br>
 <b>Exemplo:</b> a cinta fica entre a sala e o quarto. A sala tem 4 m (desta cinta até a parede do outro lado) e o quarto tem 3 m. Coloque 4 e 3: o kit soma a metade de cada, 2 + 1,5 = <b>3,5 m</b> de laje em cima desta cinta. Se a cinta é de parede de fora, só tem cômodo de um lado: coloque 0 no outro.<br><br>
 Meça sempre <b>atravessando o cômodo</b>, no sentido que cruza a cinta (não ao longo dela).</div>
 <div class="fields">
 ${sel('a_lt','Laje em cima da cinta',AJ_LT,'Laje treliçada só pesa nesta cinta se as vigotas (trilhos) se apoiam nela. Se as vigotas correm ao lado da cinta, escolha “Não tem laje”.')}
 ${TF('cinta','a_le','Altura total da laje','cm','Treliçada: 12, 16, 20 ou 25 cm (o kit usa a mais próxima).')}
 ${sel('a_lu','Para que serve a laje',[['res','Piso de casa: sala, quarto, cozinha, banheiro'],['serv','Área de serviço, lavanderia'],['cob','Laje de forro ou cobertura (só manutenção)']])}
 ${TF('cinta','a_l1','Cômodo de um lado','m','Desta cinta até a próxima parede ou viga.')}${TF('cinta','a_l2','Cômodo do outro lado','m','0 se não tiver.')}
 ${TF('cinta','a_lr','Tem contrapiso, piso e reboco por baixo (soma 1 kN/m²)','','',{chk:1})}
 ${sel('a_tt','Telhado',AJ_TT,'Se tem laje, o telhado fica em cima dela e já entra na conta da laje.')}
 ${TF('cinta','a_t1','Telhado de um lado','m','Sem laje: desta cinta até o próximo apoio do telhado.')}${TF('cinta','a_t2','Telhado do outro lado','m','0 se não tiver.')}
 ${TF('cinta','a_tb','Beiral que sai para fora','m','A aba do telhado para fora da parede. 0 se não tiver.')}
 ${sel('a_cx',"Caixa d’água em cima",[['0','Não tem'],...((window.Motor&&Motor.CAIXAS)||[0,310,500,750,1000,1500,2000,3000]).filter(x=>x>0).map(x=>[String(x),x+' litros'])])}
 ${TF('cinta','a_cn','Quantas cintas ou vigas seguram a caixa','un','Normalmente 2.')}
 </div><div id="ajRes"></div></details>`;
}
function ajRender(){
 const el=$('ajRes');if(!el)return;const v=st.t.cinta,o=ajCalc(v);
 if(!o.li.length){el.innerHTML='<p class="muted" style="margin:10px 0 0">Escolha a laje, o telhado ou a caixa d’água para ver o peso.</p>';return}
 el.innerHTML=`<ul class="sug" style="margin-top:12px">${o.li.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="kv"><div>Outras cargas fixas</div><div>${fmtF(o.g,2)} kN/m (≈ ${fmt(o.g*100,0)} kgf/m)</div><div>Carga de uso</div><div>${fmtF(o.q,2)} kN/m (≈ ${fmt(o.q*100,0)} kgf/m)</div></div>
 <button class="btn pri full" type="button" id="ajUse" style="margin-top:10px">Usar esses valores no cálculo</button>
 <p class="muted" style="margin:8px 0 0">Substitui os campos “Outras cargas fixas” e “Carga de uso”. A parede continua no campo dela. Pesos de referência da NBR 6120:2019; laje treliçada com valores aproximados de catálogo. Se o projeto der as cargas, <b>vale o projeto</b>.</p>`;
}
// ---------- Pilar e sapata (motor NBR 6118 / NBR 6122, sem alterações) ----------
const PSOLOS=[['','Não sei (o kit usa solo fraco: 50 kPa)',50,'fraco'],['mole','Fraco: argila mole, areia fofa, aterro, terreno que afunda o pé (50 kPa)',50,'fraco'],['medio','Médio: argila média, areia meio compacta (100 kPa)',100,'médio'],['firme','Firme: argila dura, areia compacta, difícil de cavar (150 kPa)',150,'firme']];
function pilarRun(v,r){
 const M=window.Motor;if(!M||!M.pilar||!r||!r.reac)return null;
 const x={};['p_b','p_h','p_H','p_n','p_s','p_nc'].forEach(k=>x[k]=num(v[k]));const bad=[];
 if(!(x.p_b>0))bad.push('p_b');if(!(x.p_h>0))bad.push('p_h');if(!(x.p_H>0))bad.push('p_H');if(!(x.p_n>=4))bad.push('p_n');if(!(x.p_s>0))bad.push('p_s');if(!(x.p_nc>=1))bad.push('p_nc');
 if(bad.length)return {bad};
 const sup=r.inp.sup,R=Math.max(0,...r.reac.filter((q,i)=>sup[i]!=='l').map(q=>q.Rk)),nc=Math.round(x.p_nc),Nk=R*nc;
 const b=Math.min(x.p_b,x.p_h),h=Math.max(x.p_b,x.p_h);let pl,sp;
 try{pl=M.pilar({b,h,le:x.p_H,Nk,Mxa:0,Mxb:0,Mya:0,Myb:0,fck:+v.fck,caa:+v.caa,modo:'ver',ver:{n:Math.round(x.p_n),phi:+v.p_phi,phit:+v.p_phit,s:x.p_s}})}catch(e){pl={err:'Não foi possível calcular o pilar com esses dados.'}}
 const so=PSOLOS.find(o=>o[0]===(v.p_solo||''))||PSOLOS[0];
 try{sp=M.sapata({a0:b,b0:h,Nk,Mk:0,sigmaEst:so[2],soloNome:so[3],Df:1,phiPilar:+v.p_phi,fck:+v.fck,caa:+v.caa})}catch(e){sp={err:'Não foi possível estimar a sapata.'}}
 return {R,nc,Nk,pl,sp,so,b,h};
}
function pilarHtml(P){
 if(!P)return '';
 if(P.bad)return '<h3 style="margin-top:18px">Pilar e sapata</h3><p class="err">Confira os campos do pilar em vermelho (pilar com pelo menos 4 barras e números maiores que zero).</p>';
 const pl=P.pl,ok=pl&&!pl.err&&pl.status==='ok',fails=pl&&pl.checks?pl.checks.filter(c=>c.st==='fail'):[];
 let h=`<h3 style="margin-top:18px">Pilar que segura a cinta</h3><div class="vst ${ok?'g':'b'}"><b>${ok?'✓ Atende':'✗ Não atende'}</b><span>${pl.err?esc(pl.err):ok?`Pilar ${fmt(P.b,0)} × ${fmt(P.h,0)} cm com ${num(st.t.cinta.p_n)} Ø ${fmtF(+st.t.cinta.p_phi,1).replace(',0','')} mm aguenta a carga.`:`${fails.length} verificaç${fails.length>1?'ões não passaram':'ão não passou'}.`}</span></div>
 <p class="muted" style="margin:8px 0 0">Carga no pilar: ${fmtF(P.R,1)} kN desta cinta × ${P.nc} cinta${P.nc>1?'s':''} = <b>${fmtF(P.Nk,1)} kN</b> (≈ ${fmt(P.Nk*100,0)} kg), mais o peso do próprio pilar.${P.nc>1?' Considerei as outras cintas com a mesma carga desta.':''}</p>`;
 if(fails.length)h+=`<ul class="sug">${fails.map(c=>`<li>${esc(c.t)}${c.fazer?`<small style="display:block">${esc(c.fazer)}</small>`:''}</li>`).join('')}</ul><p class="muted" style="margin:6px 0 0">Para passar: aumente a seção do pilar, use mais barras ou bitola maior, ou suba o fck.</p>`;
 const sp=P.sp;
 if(sp&&!sp.err&&sp.status!=='out'&&sp.dim&&sp.dim.A>0){const A=Math.ceil(sp.dim.A*10-1e-9)*10,B=Math.ceil(sp.dim.B*10-1e-9)*10;
  h+=`<h3 style="margin-top:16px">Sapata (orientação)</h3><div class="big"><b>${A} × ${B} cm</b><span>tamanho mínimo da sapata, com ${fmt(sp.dim.h*100,0)} cm de altura<small>Solo ${P.so[3]} (${P.so[2]} kPa)${P.so[0]===''?', usado porque você não informou o terreno':''} · a 1 m de profundidade</small></span></div>
  <p class="note" style="margin:8px 0 0;font-size:15px"><b>É só orientação.</b> O tamanho da sapata depende do solo, e só a sondagem e o engenheiro confirmam. Nunca faça menor que isso.</p>`}
 else h+=`<h3 style="margin-top:16px">Sapata (orientação)</h3><p class="err">${sp&&sp.err?esc(sp.err):'Com essa carga e esse solo, a sapata comum não resolve. Procure um engenheiro.'}</p>`;
 return h;
}
function formViga(){
 const v=st.t.cinta;
 $('f-cinta').innerHTML=`<p class="note" style="margin:0 0 14px;font-size:15px"><b>Uso consultivo.</b> Simula e confere uma viga ou cinta de um vão, com os critérios da NBR 6118. <b>Não substitui o projeto estrutural</b> calculado e assinado por engenheiro (ART/RRT).</p>
 <div class="grp">Peça</div><div class="fields">
 ${TF('cinta','L','Vão (comprimento entre apoios)','m')}${TF('cinta','sup','Como ela se apoia','','',{wide:1,sel:Object.entries(SUPN)})}
 ${TF('cinta','b','Largura','cm')}${TF('cinta','h','Altura','cm')}</div>
 <div class="grp">Cargas em cima da peça</div><div class="fields">
 ${TF('cinta','par','Altura da parede em cima','m','Tijolo rebocado: '+fmt(PAREDE_KN*100,0)+' kg/m² × altura ('+fmt(PAREDE_KN,1)+' kN/m por metro de altura). Deixe 0 se não tiver.')}
 ${TF('cinta','g','Outras cargas fixas','kN/m','Laje, telhado, caixa d’água… 1 kN/m ≈ 100 kgf/m.')}
 ${TF('cinta','q','Carga de uso','kN/m','Pessoas e móveis que a peça recebe.')}
 ${formAjuda(v)}
 ${TF('cinta','fck','Concreto (fck)','','',{sel:[20,25,30,35,40].map(x=>[x,'C'+x])})}
 ${TF('cinta','caa','Lugar da obra','','Define o cobrimento.',{wide:1,sel:CAA})}</div>
 <div class="grp">Armação que você quer conferir</div><div class="fields">
 ${TF('cinta','nInf','Barras de baixo','un')}${TF('cinta','phiInf','Bitola de baixo','','',{sel:BITSEL(25,1).filter(b=>b[0]>=6.3)})}
 ${TF('cinta','nSup','Barras de cima','un',v.sup==='bal'?'No balanço, as barras de cima são as principais.':'')}${TF('cinta','phiSup','Bitola de cima','','',{sel:BITSEL(25,1).filter(b=>b[0]>=6.3)})}
 ${TF('cinta','phit','Bitola do estribo','','',{sel:BITSEL(10,1).filter(b=>b[0]>=5)})}${TF('cinta','s','Estribo a cada','cm')}</div>
 <div class="grp">Pilar que segura a cinta e sapata</div>
 ${TF('cinta','p_on','Conferir também o pilar e o tamanho da sapata','','',{chk:1})}
 <div class="fields">
 ${TF('cinta','p_b','Pilar: largura','cm','Mínimo 14 cm.')}${TF('cinta','p_h','Pilar: outro lado','cm')}
 ${TF('cinta','p_H','Altura do pilar','m','Do chão (ou da sapata) até a cinta.')}${TF('cinta','p_nc','Quantas cintas chegam no pilar','un','Pilar de canto: 2. No meio de uma parede com outra parede chegando: 3.')}
 ${TF('cinta','p_n','Barras do pilar','un','Mínimo 4, uma em cada canto.')}${TF('cinta','p_phi','Bitola das barras','','',{sel:BITSEL(25,1).filter(b=>b[0]>=10)})}
 ${TF('cinta','p_phit','Bitola do estribo','','',{sel:BITSEL(10,1).filter(b=>b[0]>=5)})}${TF('cinta','p_s','Estribo a cada','cm')}
 ${TF('cinta','p_solo','Como é o terreno (para a sapata)','','Não sabe? Deixe “Não sei”: o kit usa o solo fraco, que dá a sapata maior e mais segura.',{wide:1,sel:PSOLOS.map(o=>[o[0],o[1]])})}
 </div>
 <div class="row" style="margin-top:14px"><button class="btn" type="button" id="vgEx">Voltar ao exemplo</button></div>${guideViga()}`;
}
const guideViga=()=>'<div class="guide"><span aria-hidden="true">📘</span><div>Armadura positiva, negativa e estribos: capítulo <b>Vigas sem mistério</b> do Guia.</div></div>';
let vgLast=null;
function resViga(){
 ajRender();const v=st.t.cinta,o=vgRun(v);badF('cinta',o.bad||[]);vgLast=o;
 if(o.bad){$('r-cinta').innerHTML=`<h2>Resultado</h2><p class="err" style="margin-top:12px">Confira os campos em vermelho. O vão precisa ter pelo menos 0,50 m e os outros números têm que ser maiores que zero.</p>`;return}
 if(o.err){$('r-cinta').innerHTML=`<h2>Resultado</h2><p class="err" style="margin-top:12px">${esc(o.err)}</p>`;return}
 const r=o.r,ok=r.status==='ok',fails=r.checks.filter(c=>c.st==='fail'),warn=r.checks.filter(c=>c.st!=='fail'&&c.st!=='ok');
 const st0=ok?(warn.length?'w':'g'):'b',stT=st0==='g'?'Atende':st0==='w'?'Atenção':'Não atende';
 const fl=r.flechas&&r.flechas.length?r.flechas.reduce((a,b)=>b.wt/b.lim>a.wt/a.lim?b:a):null;
 const pct=(a,b)=>b>0?Math.round(100*a/b):0;
 let h=`<div class="vst ${st0}"><b>${st0==='g'?'✓':st0==='w'?'!':'✗'} ${stT}</b><span>${ok?'A armação informada passou em todas as verificações.':`${fails.length} verificaç${fails.length>1?'ões não passaram':'ão não passou'}. Veja as sugestões abaixo.`}</span></div>
 <div class="tot vg4">
 <div><small>Momento ${r.inp.sup.includes('l')?'no engaste':'no meio'}</small><strong>${fmt(r.inp.sup.includes('l')?r.Md.neg:r.Md.pos,1)} kN·m</strong><small>aguenta ${fmt(r.inp.sup.includes('l')?r.MRd.neg:r.MRd.pos,1)} · ${pct(r.inp.sup.includes('l')?r.Md.neg:r.Md.pos,r.inp.sup.includes('l')?r.MRd.neg:r.MRd.pos)}%</small></div>
 ${!r.inp.sup.includes('l')&&r.Md.neg>0?`<div><small>Momento nos engastes</small><strong>${fmt(r.Md.neg,1)} kN·m</strong><small>aguenta ${fmt(r.MRd.neg,1)} · ${pct(r.Md.neg,r.MRd.neg)}%</small></div>`:''}
 <div><small>Cortante</small><strong>${fmt(r.Md.V,1)} kN</strong><small>estribos ${fmt(r.est.VRd3,1)} · biela ${fmt(r.est.VRd2,1)}</small></div>
 ${fl?`<div><small>Flecha</small><strong>${fmt(fl.wt,1)} mm</strong><small>limite ${fmt(fl.lim,1)} mm</small></div>`:''}
 ${(()=>{const bl=r.inp.sup.includes('l'),a=bl?r.sup:r.inf;return `<div><small>Aço ${bl?'de cima':'de baixo'}</small><strong>${fmtF(a.As,2)} cm²</strong><small>${a.n} Ø ${fmtF(a.phi,1).replace(',0','')} mm</small></div>`})()}</div>`;
 h+=dmf(r);
 h+=`<div class="row" style="margin:10px 0 0;gap:8px" role="group" aria-label="Visualização"><button class="btn${v.vis==='2d'?' pri':''}" type="button" data-vis="2d">Esquema 2D</button><button class="btn${v.vis==='3d'?' pri':''}" type="button" data-vis="3d">Ver em 3D</button></div><div id="vgVis">${v.vis==='3d'?'<div id="vg3d" class="v3d"><p class="muted" style="padding:16px">Carregando o 3D…</p></div><p class="muted" style="margin:4px 0 0">Arraste para girar · pinça ou roda do mouse para aproximar. Vermelho: região de maior momento. Laranja: perto dos apoios, onde o cortante é maior.</p><label class="chk" style="min-height:36px"><input type="checkbox" id="vgArm" checked> Mostrar armadura</label>':esquema(r)}</div>`;
 const PL=v.p_on?pilarRun(v,r):null;badF('cinta',[...(o.bad||[]),...(PL&&PL.bad?PL.bad:[])]);
 const S=vgSugestoes(o);
 if(S.length)h+=`<h3 style="margin-top:16px">Sugestões para melhorar</h3><ul class="sug">${S.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 h+=pilarHtml(PL);
 h+=`<details${ok?'':' open'}><summary>Todas as verificações (${r.checks.length})</summary><ul class="vck">${r.checks.map(c=>`<li class="${c.st}"><span class="st ${c.st==='ok'?'g':'w'}">${c.st==='ok'?'✓':'!'}</span><div>${esc(c.t)}${c.st!=='ok'&&c.fazer?`<small>${esc(c.fazer)}</small>`:''}</div></li>`).join('')}</ul></details>`;
 h+=`<p class="muted" style="margin:12px 0 0">Cargas: peso próprio ${fmtF(r.Md.pp,2)} kN/m${o.g?` + fixas ${fmtF(o.g,2)} kN/m`:''}${o.q?` + uso ${fmtF(o.q,2)} kN/m`:''}. Estado limite último com γ = 1,4. Cálculo pela NBR 6118:2023. <b>Uso consultivo:</b> a liberação da obra é do engenheiro responsável.</p>`;
 $('r-cinta').innerHTML=h;
 if(v.vis==='3d')vg3d(r);
}
function dmf(r){
 const e=r.env,L=r.inp.spans[0],W=360,H=170,x0=24,x1=W-24,yb=78;
 const all=[...e.Mmax,...e.Mmin],mx=Math.max(1e-6,...all.map(Math.abs)),sc=52/mx,X=x=>x0+(x1-x0)*x/L,Y=m=>yb+m*sc;
 const pos=e.x.map((x,i)=>`${X(x).toFixed(1)},${Y(Math.max(0,e.Mmax[i])).toFixed(1)}`).join(' '),neg=e.x.map((x,i)=>`${X(x).toFixed(1)},${Y(Math.min(0,e.Mmin[i])).toFixed(1)}`).join(' ');
 let s=`<polygon points="${X(0)},${yb} ${pos} ${X(L)},${yb}" fill="var(--acc)" opacity=".28"/><polyline points="${pos}" fill="none" stroke="var(--acc)" stroke-width="2"/>`;
 if(Math.min(...e.Mmin)<-.01)s+=`<polygon points="${X(0)},${yb} ${neg} ${X(L)},${yb}" fill="#3b82c4" opacity=".25"/><polyline points="${neg}" fill="none" stroke="#3b82c4" stroke-width="2"/>`;
 s+=`<line x1="${x0}" x2="${x1}" y1="${yb}" y2="${yb}" stroke="var(--ink)" stroke-width="3"/>`;
 const sup=r.inp.sup;[[0,sup[0]],[L,sup[1]]].forEach(([x,t])=>{const xx=X(x);if(t==='a')s+=`<path d="M${xx} ${yb} l-7 12 h14 z" fill="none" stroke="var(--ink)" stroke-width="2"/>`;else if(t==='e')s+=`<path d="M${xx} ${yb-16} v32" stroke="var(--ink)" stroke-width="3"/>${[0,1,2,3].map(k=>`<path d="M${xx+(x?0:-0)} ${yb-14+k*9} l${x?7:-7} -6" stroke="var(--ink)" stroke-width="1.4"/>`).join('')}`});
 const iP=e.Mmax.indexOf(Math.max(...e.Mmax)),iN=e.Mmin.indexOf(Math.min(...e.Mmin));
 if(e.Mmax[iP]>.01)s+=`<text x="${X(e.x[iP])}" y="${Y(e.Mmax[iP])+15}" text-anchor="middle">${fmt(e.Mmax[iP],1)} kN·m</text>`;
 if(e.Mmin[iN]<-.01)s+=`<text x="${Math.min(x1-30,Math.max(x0+30,X(e.x[iN])))}" y="${Y(e.Mmin[iN])-6}" text-anchor="middle">${fmt(e.Mmin[iN],1)} kN·m</text>`;
 s+=`<text x="${W/2}" y="${H-6}" text-anchor="middle" style="font-size:11px;fill:var(--mut)">laranja: tração embaixo · azul: tração em cima · ${fmt(L,2)} m</text>`;
 return `<h3 style="margin-top:14px">Diagrama de momento fletor</h3><svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagrama de momento fletor">${s}</svg>`;
}
function esquema(r){
 const p=r.inp,L=p.spans[0],W=360,H=150,x0=20,x1=W-20,sc=Math.min((x1-x0)/(L*100),90/p.h),w=L*100*((x1-x0)/(L*100)),hh=Math.max(56,Math.min(80,p.h*sc*1.6)),y0=34,X=x=>x0+(x1-x0)*x/L;
 const e=r.env,iP=e.Mmax.indexOf(Math.max(...e.Mmax)),bal=p.sup.includes('l');
 let s=`<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="var(--conc)" rx="2"/>`;
 const xm=bal?(p.sup[0]==='e'?0:L):e.x[iP];
 s+=`<rect x="${Math.max(x0,X(xm)-w*.15)}" y="${y0}" width="${Math.min(w*.3,x1-Math.max(x0,X(xm)-w*.15))}" height="${hh}" fill="#ef4444" opacity=".18"/>`;
 p.sup.forEach((t,i)=>{if(t!=='l')s+=`<rect x="${i?x1-w*.12:x0}" y="${y0}" width="${w*.12}" height="${hh}" fill="var(--acc)" opacity=".2"/>`});
 const c=6;s+=`<line x1="${x0+4}" x2="${x1-4}" y1="${y0+hh-c}" y2="${y0+hh-c}" stroke="var(--steel)" stroke-width="3"/><line x1="${x0+4}" x2="${x1-4}" y1="${y0+c}" y2="${y0+c}" stroke="var(--steel)" stroke-width="2"/>`;
 const ns=Math.min(60,Math.floor(L*100/r.est.s)+1);for(let i=0;i<ns;i++){const xx=x0+6+(w-12)*(ns>1?i/(ns-1):.5);s+=`<line x1="${xx}" x2="${xx}" y1="${y0+3}" y2="${y0+hh-3}" stroke="var(--steel)" stroke-width="1.2" opacity=".8"/>`}
 s+=`<text x="${x0}" y="${y0+hh+20}">${r.inf.n} Ø ${fmtF(r.inf.phi,1).replace(',0','')} embaixo · ${r.sup.n} Ø ${fmtF(r.sup.phi,1).replace(',0','')} em cima</text><text x="${x0}" y="${y0-20}" style="fill:var(--mut)">estribos Ø ${fmtF(r.est.phit,1).replace(',0','')} c/ ${r.est.s} cm</text><text x="${x0}" y="${y0-5}" style="font-size:11px;fill:var(--mut)">vermelho: maior momento · laranja: maior cortante</text>`;
 return `<svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Esquema da viga com armação">${s}</svg>`;
}
let THREEp=null;
function loadThree(){if(window.THREE)return Promise.resolve();if(THREEp)return THREEp;THREEp=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.onload=ok;sc.onerror=()=>{THREEp=null;no()};document.head.appendChild(sc)});return THREEp}
let v3=null;
function vg3d(r){
 const box=$('vg3d');if(!box)return;
 loadThree().then(()=>{if(!$('vg3d')||st.t.cinta.vis!=='3d')return;const T=THREE,el=$('vg3d');el.innerHTML='';
  if(v3){v3.stop();v3=null}
  const W=el.clientWidth||340,Hh=Math.round(W*.62),R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(W,Hh);el.appendChild(R.domElement);
  const S=new T.Scene(),cam=new T.PerspectiveCamera(40,W/Hh,.01,100);S.add(new T.AmbientLight(0xffffff,.75));const dl=new T.DirectionalLight(0xffffff,.6);dl.position.set(3,5,4);S.add(dl);
  const p=r.inp,L=p.spans[0],b=p.b/100,h=p.h/100,c=(Mo.CAA[p.caa]||Mo.CAA[2]).vp/100,G=new T.Group();S.add(G);
  const conc=new T.Mesh(new T.BoxGeometry(L,h,b),new T.MeshLambertMaterial({color:0xb9bcb8,transparent:true,opacity:.28,depthWrite:false}));G.add(conc);
  const edges=new T.LineSegments(new T.EdgesGeometry(conc.geometry),new T.LineBasicMaterial({color:0x666666}));G.add(edges);
  const e=r.env,bal=p.sup.includes('l'),iP=e.Mmax.indexOf(Math.max(...e.Mmax)),xm=bal?(p.sup[0]==='e'?0:L):e.x[iP];
  const zone=(x,w,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h*1.01,b*1.01),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false}));m.position.x=x-L/2;G.add(m)};
  zone(Math.min(L-L*.15,Math.max(L*.15,xm)),L*.3,0xef4444);p.sup.forEach((t,i)=>{if(t!=='l')zone(i?L-L*.06:L*.06,L*.12,0xff8a2b)});
  const arm=new T.Group();G.add(arm);const steel=new T.MeshLambertMaterial({color:0x8a4b2a});
  const bars=(n,phi,y)=>{const rr=phi/2000,cyl=new T.CylinderGeometry(rr,rr,L-.04,8);for(let i=0;i<n;i++){const z=n>1?-b/2+c+.006+i*(b-2*c-.012)/(n-1):0;const m=new T.Mesh(cyl,steel);m.rotation.z=Math.PI/2;m.position.set(0,y,z);arm.add(m)}};
  bars(r.inf.n,r.inf.phi,-h/2+c+.008);bars(r.sup.n,r.sup.phi,h/2-c-.008);
  const ns=Math.min(80,Math.floor(L*100/r.est.s)+1),sm=new T.LineBasicMaterial({color:0x8a4b2a});
  for(let i=0;i<ns;i++){const x=-L/2+.02+(L-.04)*(ns>1?i/(ns-1):.5),yy=h/2-c,zz=b/2-c;const g=new T.BufferGeometry().setFromPoints([[-yy,-zz],[-yy,zz],[yy,zz],[yy,-zz],[-yy,-zz]].map(([y,z])=>new T.Vector3(x,y,z)));arm.add(new T.Line(g,sm))}
  p.sup.forEach((t,i)=>{if(t==='l')return;const s2=new T.Mesh(new T.BoxGeometry(.2,.35,b*1.2),new T.MeshLambertMaterial({color:t==='e'?0x555555:0x7a8288}));s2.position.set((i?1:-1)*(L/2+(t==='e'?.1:-.1)),t==='e'?0:-h/2-.18,0);G.add(s2)});
  let rx=.45,ry=-.6,dist=Math.max(L*1.25,1.2);const place=()=>{cam.position.set(dist*Math.sin(ry)*Math.cos(rx),dist*Math.sin(rx),dist*Math.cos(ry)*Math.cos(rx));cam.lookAt(0,0,0)};place();
  let run=true,drag=null,pin=null;const loop=()=>{if(!run)return;R.render(S,cam);requestAnimationFrame(loop)};loop();
  const cv=R.domElement;cv.style.touchAction='none';const pts=new Map();
  cv.addEventListener('pointerdown',ev=>{pts.set(ev.pointerId,[ev.clientX,ev.clientY]);cv.setPointerCapture(ev.pointerId)});
  cv.addEventListener('pointermove',ev=>{if(!pts.has(ev.pointerId))return;const o=pts.get(ev.pointerId);if(pts.size===1){ry-=(ev.clientX-o[0])*.01;rx=Math.max(-1.3,Math.min(1.3,rx+(ev.clientY-o[1])*.01))}pts.set(ev.pointerId,[ev.clientX,ev.clientY]);if(pts.size===2){const [a,b2]=[...pts.values()],d=Math.hypot(a[0]-b2[0],a[1]-b2[1]);if(pin)dist=Math.max(.4,Math.min(30,dist*pin/d));pin=d}place()});
  const up=ev=>{pts.delete(ev.pointerId);if(pts.size<2)pin=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',ev=>{ev.preventDefault();dist=Math.max(.4,Math.min(30,dist*(ev.deltaY>0?1.1:.9)));place()},{passive:false});
  const ck=$('vgArm');if(ck)ck.addEventListener('change',()=>{arm.visible=ck.checked});
  v3={stop:()=>{run=false;R.dispose()}};
 }).catch(()=>{const el=$('vg3d');if(el)el.innerHTML='<p class="err" style="margin:8px">O 3D precisa de internet na primeira vez. Use o Esquema 2D, que funciona sem internet.</p>'});
}

// ---------- navegação ----------
const FORM={cinta:formViga,projeto:formProjeto,emenda:formEmenda,estribo:formEstribo,cobrimento:formCob,checklist:formCk,bitolas:formBit};
const RES={cinta:resViga,projeto:resProjeto,emenda:resEmenda,estribo:resEstribo,cobrimento:resCob,checklist:resCk,bitolas:resBit};
const FORMCHG={emenda:['tipo','pos'],cobrimento:['peca'],checklist:['tipo']};
function renderTools(){$('tools').innerHTML=TOOLS.map(([k,l])=>`<button role="tab" id="tool-${k}" aria-selected="${k===st.view}" data-v="${k}">${TI[k]}<span>${l}</span></button>`).join('')}
function renderHome(){$('homeGrid').innerHTML=TOOLS.slice(1).map(([k,l,d])=>`<button type="button" data-go="${k}">${TI[k]}<b>${l}</b><span>${d}</span></button>`).join('')}
function setView(k,opt={}){
 if(!TOOLS.some(t=>t[0]===k))k='inicio';st.view=k;save();document.body.dataset.view=k;renderTools();
 document.querySelectorAll('.view').forEach(s=>s.classList.toggle('on',s.id==='v-'+k));
 if(k!=='cinta'&&v3){v3.stop();v3=null}
 if(k==='comprar'){renderTabs();renderForm();renderRes();renderList()}
 else if(FORM[k]){FORM[k]();RES[k]()}
 if(k==='bitolas')renderBit();
 const hh=k==='comprar'?st.tab:k;if(!opt.keepHash&&location.hash!=='#'+hh)history.replaceState(null,'','#'+hh);
 if(opt.scroll)window.scrollTo({top:0});
}
$('tools').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.v,{scroll:1})});
$('homeGrid').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setView(b.dataset.go,{scroll:1})});
const MAIN=document.querySelector('main');
MAIN.addEventListener('input',e=>{const t=e.target.dataset.t,k=e.target.dataset.k;if(!t||!k)return;st.t[t][k]=e.target.type==='checkbox'?e.target.checked:e.target.value;save();if(e.target.tagName!=='SELECT'&&e.target.type!=='checkbox')RES[t]()});
MAIN.addEventListener('change',e=>{const t=e.target.dataset.t,k=e.target.dataset.k;
 if(e.target.dataset.ck){const v=st.t.checklist;v.on[e.target.dataset.ck]=e.target.checked;e.target.closest('.ck').classList.toggle('on',e.target.checked);save();resCk();return}
 if(!t||!k||(e.target.tagName!=='SELECT'&&e.target.type!=='checkbox'))return;st.t[t][k]=e.target.type==='checkbox'?e.target.checked:e.target.value;save();
 if((FORMCHG[t]||[]).includes(k)||(t==='cobrimento'&&k==='peca')){FORM[t]();const n=$(`t-${t}-${k}`);if(n)n.focus()}RES[t]()});
MAIN.addEventListener('click',async e=>{const id=e.target.id;
 if(id==='vgEx'){st.t.cinta={...TDEF.cinta};save();formViga();resViga();return}
 if(id==='ajUse'){const o=ajCalc(st.t.cinta);st.t.cinta.g=fmtF(o.g,2);st.t.cinta.q=fmtF(o.q,2);st.t.cinta.a_open=true;save();formViga();resViga();toast('Cargas colocadas no cálculo');$('t-cinta-g')?.scrollIntoView({block:'center'});return}
 if(e.target.dataset.vis){st.t.cinta.vis=e.target.dataset.vis;save();resViga();return}
 if(id==='pjEx'){st.t.projeto={...TDEF.projeto};save();formProjeto();resProjeto();return}
 if(id==='pjClr'){st.t.projeto.txt='';save();formProjeto();resProjeto();$('t-projeto-txt').focus();return}
 if(id==='pjAdd'){const v=st.t.projeto;st.list.push({id:Date.now()+''+Math.random().toString(36).slice(2,6),el:'linha',v:{nome:v.nome||'Linhas do projeto',txt:v.txt,mult:v.mult}});save();toast('Adicionado à lista de compras (em Comprar aço)');return}
 if(id==='esAdd'){const v=st.t.estribo,o=estriboCalc(v);if(!o.tot)return;st.list.push({id:Date.now()+''+Math.random().toString(36).slice(2,6),el:'avulsa',v:{nome:`Estribos ${fmt(o.a/10,1)}×${fmt(o.b/10,1)}`,qb:0,Lb:0,db:num(v.d),qe:o.tot,be:o.a/10,he:o.b/10,de:num(v.d),corte:o.corte/100}});save();toast('Adicionado à lista de compras (em Comprar aço)');return}
 if(id==='ckCopy'){const ok=await copyText(ckText());toast(ok?'Relatório copiado.':'Não deu para copiar. Use o botão do WhatsApp.');return}
 if(id==='ckClr'){if(!ckConfirm){ckConfirm=true;resCk();setTimeout(()=>{ckConfirm=false;if($('ckClr'))$('ckClr').textContent='Nova conferência'},4000);return}ckConfirm=false;st.t.checklist.on={};st.t.checklist.peca='';save();formCk();resCk();toast('Checklist zerado');return}
});
async function copyText(txt){try{await navigator.clipboard.writeText(txt);return true}catch(err){const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}ta.remove();return ok}}
MAIN.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.dataset.t){e.preventDefault();const box=e.target.closest('.card');const all=[...box.querySelectorAll('input:not([type=checkbox]),select,textarea')].filter(n=>n.offsetParent);const i=all.indexOf(e.target);if(all[i+1])all[i+1].focus();else e.target.blur()}});

document.addEventListener('toggle',e=>{if(e.target.id==='ajBox'){st.t.cinta.a_open=e.target.open;save()}},true);
