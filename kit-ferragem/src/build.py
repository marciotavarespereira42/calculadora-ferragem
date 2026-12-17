import re,pathlib
B=pathlib.Path('/home/user/kit-ferragem')
old=pathlib.Path('/home/user/calculadora-ferragem/index.html').read_text()
css=(B/'src/extra.css').read_text()+"body:not([data-view=comprar]) .mini{display:none!important}@media(max-width:900px){body:not([data-view=comprar]){padding-bottom:0}}\n"
body=(B/'src/body.html').read_text()
tools=(B/'src/tools.js').read_text()
def rep(s,a,b,cnt=1):
    assert s.count(a)==cnt,(a,s.count(a)); return s.replace(a,b)
h=old
h=rep(h,'<title>Calculadora de ferragem</title>','<title>Kit Ferragem na Obra</title>')
h=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Kit Ferragem na Obra: app de celular com ferramentas de ferragem para a sua obra. Calcula quantas barras de aço comprar com plano de corte, explica as linhas do quadro de ferros do projeto (N1 – 3 Ø 10,0 C=444), dá comprimento de emenda, ancoragem e gancho pela NBR 6118, medida e corte de estribo, cobrimento e espaçador, checklist antes de concretar com relatório no WhatsApp e tabela de bitolas. Visual limpo, letras grandes, destaque em laranja.">',h)
h=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Kit Ferragem na Obra: aço para comprar, leitura do projeto, emendas e ganchos, estribo, cobrimento e checklist antes de concretar.">',h)
h=rep(h,'content="Ferragem">','content="Kit Ferragem">')
h=rep(h,'</style>',css+'</style>')
i=h.index('<body>')+len('<body>'); j=h.index('<script>')
h=h[:i]+'\n'+body+'\n'+h[j:]
h=rep(h,"[25,3.853,'CA-50','1\"']];","[25,3.853,'CA-50','1\"'],[32,6.313,'CA-50','1 1/4\"']];")
h=rep(h,"const bit=d=>BIT.find(b=>b[0]==d)||BIT[3];","const bit=d=>BIT.find(b=>b[0]==d)||[+d,.006165*d*d,d<6.3?'CA-60':'CA-50',''];")
h=rep(h," G('Estribos'),N('qe','Quantidade de estribos','un',0,'Deixe 0 se não precisar'),N('be','Largura do estribo','cm',10,'Medida externa do estribo pronto'),N('he','Altura do estribo','cm',25),S('de','Bitola do estribo',5)]}\n};",
 " G('Estribos'),N('qe','Quantidade de estribos','un',0,'Deixe 0 se não precisar'),N('be','Largura do estribo','cm',10,'Medida externa do estribo pronto'),N('he','Altura do estribo','cm',25),S('de','Bitola do estribo',5)]},\nlinha:{t:'Linha do projeto',full:'Linhas do projeto',hide:1,f:[T('nome','Nome','Linhas do projeto')]}\n};")
h=rep(h," const x={};for(const k in v)x[k]=num(v[k]);\n if(el==='laje')"," const x={};for(const k in v)x[k]=num(v[k]);\n if(el==='linha'){const r=projetoPieces(v.txt,multOf(v.mult));r.pcs.forEach(p=>o.pc.push(p));if(!o.pc.length)o.err.push('txt');return o}\n if(el==='laje')")
h=rep(h,"P('Estribos '+fmt(x.be,1)+' × '+fmt(x.he,1)+' cm',v.de,(2*x.be+2*x.he+2*hook(+v.de))/100,x.qe);","P('Estribos '+fmt(x.be,1)+' × '+fmt(x.he,1)+' cm',v.de,x.corte>0?x.corte:(2*x.be+2*x.he+2*hook(+v.de))/100,x.qe);")
h=rep(h,"sapata:`${x('A')}×${x('B')} cm`,avulsa:''}[el];","sapata:`${x('A')}×${x('B')} cm`,avulsa:'',linha:''}[el];")
h=rep(h," const q=num(v.q);return {nm,det:d+(q>1?"," const q=el==='linha'?multOf(v.mult):num(v.q);return {nm,det:d+(q>1?")
h=rep(h,"function renderTabs(){$('tabs').innerHTML=Object.keys(ELS).map(","function renderTabs(){$('tabs').innerHTML=Object.keys(ELS).filter(k=>!ELS[k].hide).map(")
h=rep(h,"function setTab(k,focus){if(!ELS[k])return;","function setTab(k,focus){if(!ELS[k]||ELS[k].hide)return;")
h=rep(h,"$('tabs').addEventListener('keydown',e=>{const ks=Object.keys(ELS),","$('tabs').addEventListener('keydown',e=>{const ks=Object.keys(ELS).filter(k=>!ELS[k].hide),")
h=rep(h,"addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(ELS[k]&&k!==st.tab)setTab(k)});",
 "addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(ELS[k]&&!ELS[k].hide){if(st.view!=='comprar')setView('comprar',{keepHash:1});if(k!==st.tab)setTab(k)}else if(TOOLS.some(t=>t[0]===k)&&k!==st.view)setView(k,{keepHash:1})});")
h=rep(h,"function renderBit(){$('bitTable').innerHTML=`<thead><tr><th>Bitola</th><th>Polegada</th><th class=\"n\">kg/m</th><th class=\"n\">kg por barra</th></tr></thead><tbody>${BIT.map(b=>`<tr><td><strong>${fmt(b[0],1)} mm</strong> <span class=\"muted\">${b[2]}</span></td><td>${b[3]||'–'}</td><td class=\"n\">${fmtF(b[1],3)}</td><td class=\"n\">${fmtF(b[1]*12,2)}</td></tr>`).join('')}</tbody>`}",
 "function renderBit(){$('bitTable').innerHTML=`<thead><tr><th>Bitola</th><th>Polegada</th><th class=\"n\">kg/m</th><th class=\"n\">kg por barra</th><th class=\"n\">Área (cm²)</th><th class=\"n\">Barras por 100 kg</th></tr></thead><tbody>${BIT.map(b=>`<tr><td><strong>${fmt(b[0],1)} mm</strong> <span class=\"muted\">${b[2]}</span></td><td>${b[3]||'–'}</td><td class=\"n\">${fmtF(b[1],3)}</td><td class=\"n\">${fmtF(b[1]*12,2)}</td><td class=\"n\">${fmtF(area(b[0]),2)}</td><td class=\"n\">${fmt(100/(b[1]*12),1)}</td></tr>`).join('')}</tbody>`}")
h=rep(h,"const h0=location.hash.slice(1);if(ELS[h0])st.tab=h0;\nrenderTabs();renderForm();renderRes();renderList();renderBit();",
 tools+"\nrenderHome();const h0=location.hash.slice(1);\nif(ELS[h0]&&!ELS[h0].hide){st.tab=h0;setView('comprar',{keepHash:1})}else if(TOOLS.some(t=>t[0]===h0))setView(h0,{keepHash:1});else setView(st.view);")
h=rep(h,"localStorage.getItem('calcFerragem')","localStorage.getItem('kitFerragem')")
h=rep(h,"localStorage.setItem('calcFerragem',","localStorage.setItem('kitFerragem',")
h=rep(h,"<div><small>Concreto</small><strong>${fmtF(conc,2)} m³</strong></div>${anyP","${conc>0?`<div><small>Concreto</small><strong>${fmtF(conc,2)} m³</strong></div>`:''}${anyP")
h=rep(h,'<script>\n{','<script src="engine.js"></script>\n<script>\n{')
h=rep(h,'Inclui ${fmt(st.marg,0)}% de margem para perdas (ajuste na lista de compras). *Arame:','Inclui ${fmt(st.marg,0)}% de margem para perdas (ajuste na lista de compras). Margem aplicada arredondando para barra inteira: em pedidos pequenos a sobra pode passar de ${fmt(st.marg,0)}%. *Arame:')
h=rep(h,'A margem cobre erro de corte e barra torta.','A margem cobre erro de corte e barra torta. Ela é aplicada arredondando para barra inteira: em pedidos pequenos a sobra pode passar da margem.')
(B/'index.html').write_text(h)
print(len(h))
