// ---------- 7. Verificar viga ou cinta (motor da Calculadora Estrutural APEX, sem alterações) ----------
const SUPV={aa:['a','a'],ea:['e','a'],ee:['e','e'],bal:['e','l']};
const SUPN={aa:'Apoiada nas duas pontas',ea:'Engastada numa ponta e apoiada na outra',ee:'Engastada nas duas pontas',bal:'Balanço (presa numa ponta, solta na outra)'};
const PAREDE_KN=1.8; // kN/m por metro de altura de parede (mesmo valor da Calculadora APEX)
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
 try{r=E.viga(I.p)}catch(e){return {err:'Não foi possível calcular com esses dados. Confira as medidas.'}}
 if(r.err&&!r.checks.length)return {err:r.err};
 if(r.status!=='ok'){try{rd=E.viga({...I.p,modo:'dim'});if(rd.status!=='ok'&&rd.status!=='pend')sug=E.sugerir('viga',{...I.p,modo:'dim'})}catch(e){}}
 return {...I,r,rd,sug};
}
function vgSugestoes(o){
 const {r,rd,sug,p}=o,S=[],L=p.spans[0],bal=p.sup.includes('l');
 const fails=r.checks.filter(c=>c.st==='fail'),has=re=>fails.some(c=>re.test(c.t));
 const AsInf=r.inf.As;
 if(has(/^Flexão positiva|^Armadura mínima|^Ductilidade/)||(bal&&has(/^Flexão negativa/))){
  if(rd&&rd.status!=='fail'&&rd.inf){const main=bal?rd.sup:rd.inf,cur=bal?r.sup:r.inf;S.push(`<b>Aumente o aço ${bal?'de cima':'de baixo'}:</b> use ${main.n} Ø ${fmtF(main.phi,1).replace(',0','')} mm (${fmtF(main.As,2)} cm²). Hoje são ${cur.n} Ø ${fmtF(cur.phi,1).replace(',0','')} mm = ${fmtF(cur.As,2)} cm², faltam ${fmtF(Math.max(0,main.As-cur.As),2)} cm².`)}
  else S.push(`<b>Aumente o aço ${bal?'de cima':'de baixo'}</b>: mais barras ou uma bitola maior. Hoje são ${fmtF(AsInf,2)} cm².`)}
 if(!bal&&has(/^Flexão negativa/)&&rd&&rd.sup)S.push(`<b>Barras de cima:</b> nas pontas engastadas, use ${rd.sup.n} Ø ${fmtF(rd.sup.phi,1).replace(',0','')} mm.`);
 if(has(/^Estribos|^Biela|^Compressão diagonal|^Espaçamento dos estribos|^Diâmetro do estribo/)&&rd&&rd.est)S.push(`<b>Estribos:</b> use Ø ${fmtF(rd.est.phit,1).replace(',0','')} mm a cada ${rd.est.s} cm.`);
 if(has(/^Biela|^Compressão diagonal/))S.push('<b>O concreto não aguenta o cortante:</b> aumente a largura ou a altura da peça. Só aumentar o estribo não resolve.');
 if(sug)S.push(`<b>Aumente a ${sug.campo==='h'?'altura':'seção'}:</b> com ${sug.txt} a peça passa. Aumentar a altura costuma ser mais eficiente do que engrossar o ferro, porque aumenta o braço de alavanca.`);
 else if(rd&&rd.status==='fail')S.push('<b>A seção é pequena demais para esse vão e essa carga</b>, mesmo com mais aço. É preciso mudar a peça.');
 const hL=bal?p.h/(L*100)<1/5:p.h/(L*100)<(p.sup[0]==='e'&&p.sup[1]==='e'?1/15:1/12);
 if(hL&&fails.length)S.push(`<b>Altura baixa para o vão:</b> ${p.h} cm para ${fmt(L,2)} m. Como regra de pré-dimensionamento, a altura costuma ficar perto de ${bal?'1/5':'1/10 a 1/12'} do vão (${Math.ceil(L*100/(bal?5:11)/5)*5} cm).`);
 if(!bal&&L>5&&fails.length)S.push('<b>Vão longo:</b> se a arquitetura permitir, um pilar no meio do vão divide o momento por cerca de 4.');
 if(bal&&L>1.5&&fails.length)S.push('<b>Balanço longo:</b> encurte o balanço ou crie um apoio na ponta.');
 if(has(/cabem|^Espaçamento entre barras|camada/))S.push('<b>Barras apertadas:</b> risco de bicheira (o concreto não passa entre as barras). Use menos barras de bitola maior, ou distribua em duas camadas, e confira a brita.');
 if(has(/^Flecha/))S.push('<b>Flecha acima do limite:</b> aumentar a altura é o que mais reduz a flecha. Concreto mais forte ajuda um pouco.');
 if(has(/apoio de extremidade|chegam ao apoio/))S.push('<b>Ancoragem:</b> a barra de baixo não tem espaço para ancorar no apoio. Use gancho na ponta ou um apoio (pilar) mais largo.');
 return S;
}
function formViga(){
 const v=st.t.viga;
 $('f-viga').innerHTML=`<p class="note" style="margin:0 0 14px;font-size:15px"><b>Uso consultivo.</b> Simula e confere uma viga ou cinta de um vão, com os critérios da NBR 6118. <b>Não substitui o projeto estrutural</b> calculado e assinado por engenheiro (ART/RRT).</p>
 <div class="grp">Peça</div><div class="fields">
 ${TF('viga','L','Vão (comprimento entre apoios)','m')}${TF('viga','sup','Como ela se apoia','','',{sel:Object.entries(SUPN)})}
 ${TF('viga','b','Largura','cm')}${TF('viga','h','Altura','cm')}</div>
 <div class="grp">Cargas em cima da peça</div><div class="fields">
 ${TF('viga','par','Altura da parede em cima','m','Tijolo rebocado: '+fmt(PAREDE_KN,1)+' kN/m por metro de altura. Deixe 0 se não tiver.')}
 ${TF('viga','g','Outras cargas fixas','kN/m','Laje, telhado, caixa d’água… 1 kN/m ≈ 100 kgf/m.')}
 ${TF('viga','q','Carga de uso','kN/m','Pessoas e móveis que a peça recebe.')}
 ${TF('viga','fck','Concreto (fck)','','',{sel:[20,25,30,35,40].map(x=>[x,'C'+x])})}
 ${TF('viga','caa','Lugar da obra','','Define o cobrimento.',{wide:1,sel:CAA})}</div>
 <div class="grp">Armação que você quer conferir</div><div class="fields">
 ${TF('viga','nInf','Barras de baixo','un')}${TF('viga','phiInf','Bitola de baixo','','',{sel:BITSEL(25,1).filter(b=>b[0]>=6.3)})}
 ${TF('viga','nSup','Barras de cima','un',v.sup==='bal'?'No balanço, as barras de cima são as principais.':'')}${TF('viga','phiSup','Bitola de cima','','',{sel:BITSEL(25,1).filter(b=>b[0]>=6.3)})}
 ${TF('viga','phit','Bitola do estribo','','',{sel:BITSEL(10,1).filter(b=>b[0]>=5)})}${TF('viga','s','Estribo a cada','cm')}</div>
 <div class="row" style="margin-top:14px"><button class="btn" type="button" id="vgEx">Voltar ao exemplo</button></div>${guideViga()}`;
}
const guideViga=()=>'<div class="guide"><span aria-hidden="true">📘</span><div>Armadura positiva, negativa e estribos: capítulo <b>Vigas sem mistério</b> do Guia.</div></div>';
let vgLast=null;
function resViga(){
 const v=st.t.viga,o=vgRun(v);badF('viga',o.bad||[]);vgLast=o;
 if(o.bad){$('r-viga').innerHTML=`<h2>Resultado</h2><p class="err" style="margin-top:12px">Confira os campos em vermelho. O vão precisa ter pelo menos 0,50 m e os outros números têm que ser maiores que zero.</p>`;return}
 if(o.err){$('r-viga').innerHTML=`<h2>Resultado</h2><p class="err" style="margin-top:12px">${esc(o.err)}</p>`;return}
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
 <div><small>Aço de baixo</small><strong>${fmtF(r.inf.As,2)} cm²</strong><small>${r.inf.n} Ø ${fmtF(r.inf.phi,1).replace(',0','')} mm</small></div></div>`;
 h+=dmf(r);
 h+=`<div class="row" style="margin:10px 0 0;gap:8px" role="group" aria-label="Visualização"><button class="btn${v.vis==='2d'?' pri':''}" type="button" data-vis="2d">Esquema 2D</button><button class="btn${v.vis==='3d'?' pri':''}" type="button" data-vis="3d">Ver em 3D</button></div><div id="vgVis">${v.vis==='3d'?'<div id="vg3d" class="v3d"><p class="muted" style="padding:16px">Carregando o 3D…</p></div><p class="muted" style="margin:4px 0 0">Arraste para girar · pinça ou roda do mouse para aproximar. Vermelho: região de maior momento. Laranja: perto dos apoios, onde o cortante é maior.</p><label class="chk" style="min-height:36px"><input type="checkbox" id="vgArm" checked> Mostrar armadura</label>':esquema(r)}</div>`;
 const S=vgSugestoes(o);
 if(S.length)h+=`<h3 style="margin-top:16px">Sugestões para melhorar</h3><ul class="sug">${S.map(x=>`<li>${x}</li>`).join('')}</ul>`;
 h+=`<details${ok?'':' open'}><summary>Todas as verificações (${r.checks.length})</summary><ul class="vck">${r.checks.map(c=>`<li class="${c.st}"><span class="st ${c.st==='ok'?'g':'w'}">${c.st==='ok'?'✓':'!'}</span><div>${esc(c.t)}${c.st!=='ok'&&c.fazer?`<small>${esc(c.fazer)}</small>`:''}</div></li>`).join('')}</ul></details>`;
 h+=`<p class="muted" style="margin:12px 0 0">Cargas: peso próprio ${fmtF(r.Md.pp,2)} kN/m${o.g?` + fixas ${fmtF(o.g,2)} kN/m`:''}${o.q?` + uso ${fmtF(o.q,2)} kN/m`:''}. Estado limite último com γ = 1,4. Cálculo pela NBR 6118:2023 com o mesmo motor da Calculadora Estrutural APEX. <b>Uso consultivo:</b> a liberação da obra é do engenheiro responsável.</p>`;
 $('r-viga').innerHTML=h;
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
 const p=r.inp,L=p.spans[0],W=360,H=150,x0=20,x1=W-20,sc=Math.min((x1-x0)/(L*100),90/p.h),w=L*100*((x1-x0)/(L*100)),hh=Math.max(36,p.h*sc*1.6),y0=(H-hh)/2-6,X=x=>x0+(x1-x0)*x/L;
 const e=r.env,iP=e.Mmax.indexOf(Math.max(...e.Mmax)),bal=p.sup.includes('l');
 let s=`<rect x="${x0}" y="${y0}" width="${w}" height="${hh}" fill="var(--conc)" rx="2"/>`;
 const xm=bal?(p.sup[0]==='e'?0:L):e.x[iP];
 s+=`<rect x="${Math.max(x0,X(xm)-w*.15)}" y="${y0}" width="${Math.min(w*.3,x1-Math.max(x0,X(xm)-w*.15))}" height="${hh}" fill="#ef4444" opacity=".18"/>`;
 p.sup.forEach((t,i)=>{if(t!=='l')s+=`<rect x="${i?x1-w*.12:x0}" y="${y0}" width="${w*.12}" height="${hh}" fill="var(--acc)" opacity=".2"/>`});
 const c=6;s+=`<line x1="${x0+4}" x2="${x1-4}" y1="${y0+hh-c}" y2="${y0+hh-c}" stroke="var(--steel)" stroke-width="3"/><line x1="${x0+4}" x2="${x1-4}" y1="${y0+c}" y2="${y0+c}" stroke="var(--steel)" stroke-width="2"/>`;
 const ns=Math.min(60,Math.floor(L*100/r.est.s)+1);for(let i=0;i<ns;i++){const xx=x0+6+(w-12)*(ns>1?i/(ns-1):.5);s+=`<line x1="${xx}" x2="${xx}" y1="${y0+3}" y2="${y0+hh-3}" stroke="var(--steel)" stroke-width="1.2" opacity=".8"/>`}
 s+=`<text x="${x0}" y="${y0+hh+18}">${r.inf.n} Ø ${fmtF(r.inf.phi,1).replace(',0','')} embaixo · ${r.sup.n} Ø ${fmtF(r.sup.phi,1).replace(',0','')} em cima</text><text x="${x0}" y="${y0-6}" style="fill:var(--mut)">estribos Ø ${fmtF(r.est.phit,1).replace(',0','')} c/ ${r.est.s} cm · vermelho: maior momento · laranja: maior cortante</text>`;
 return `<svg class="dg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Esquema da viga com armação">${s}</svg>`;
}
let THREEp=null;
function loadThree(){if(window.THREE)return Promise.resolve();if(THREEp)return THREEp;THREEp=new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.onload=ok;sc.onerror=()=>{THREEp=null;no()};document.head.appendChild(sc)});return THREEp}
let v3=null;
function vg3d(r){
 const box=$('vg3d');if(!box)return;
 loadThree().then(()=>{if(!$('vg3d')||st.t.viga.vis!=='3d')return;const T=THREE,el=$('vg3d');el.innerHTML='';
  if(v3){v3.stop();v3=null}
  const W=el.clientWidth||340,Hh=Math.round(W*.62),R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(W,Hh);el.appendChild(R.domElement);
  const S=new T.Scene(),cam=new T.PerspectiveCamera(40,W/Hh,.01,100);S.add(new T.AmbientLight(0xffffff,.75));const dl=new T.DirectionalLight(0xffffff,.6);dl.position.set(3,5,4);S.add(dl);
  const p=r.inp,L=p.spans[0],b=p.b/100,h=p.h/100,c=(E.CAA[p.caa]||E.CAA[2]).vp/100,G=new T.Group();S.add(G);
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
