// Camadas de referência. As feições de origem não precisam entrar nos projetos salvos.
const $ = id=>document.getElementById(id)
const D=JSON.parse($('dados').textContent)
$('dados').remove()
const KEYS=['regioes','estados','municipios','rios','rodovias','capitais','meus']
const creditos='IBGE · Censo 2022 · ANA · DNIT · K. do Prado · Natural Earth'
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/^br\s*(\d{1,3})$/,(_,n)=>'br'+n.padStart(3,'0'))
const numerador=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:3})
const fmt=n=>numerador.format(n)
const porUF=new Map(D.estados.map(x=>[x.sigla,x]))
D.capitais=D.municipios.filter(x=>x.capital)
D.regioes=[...new Set(D.estados.map(x=>x.regiao))].map(nome=>{
  const parte=D.estados.filter(x=>x.regiao===nome)
  return {id:nome,nome,ufs:parte.map(x=>x.sigla),pop:parte.reduce((s,x)=>s+x.pop,0),area:parte.reduce((s,x)=>s+x.area,0),
    geometry:{type:'MultiPolygon',coordinates:parte.flatMap(x=>x.geometry.type==='Polygon'?[x.geometry.coordinates]:x.geometry.coordinates)}}
})
const items=k=>k==='meus'?P.meus:D[k]
const paletas={
  claro:['#89cdb2','#f6bc80','#f2d781','#a6bde9','#bea9d8'],
  escuro:['#347761','#a56341','#8f772c','#425f93','#705184'],
  papel:['#c5e7d2','#f6d1c1','#f7e5b4','#ccd9ef','#dacdea'],
  contraste:['#00ffce','#ff9850','#ffe72d','#62c4ff','#ff9ff8']
}
const nomesRegiao=['Norte','Nordeste','Centro-Oeste','Sudeste','Sul']
const regioesColor=()=>Object.fromEntries(nomesRegiao.map((r,i)=>[r,paletas[P.tema][i]]))
const padroes={
  regioes:['Regiões',true,'',1,13,false],
  estados:['Estados',true,'',1.4,13,true],
  municipios:['Municípios',false,'#577584',0.65,12,true],
  rios:['Rios',true,'#237ba5',1.45,12,true],
  rodovias:['Rodovias federais',false,'#b44829',1.55,12,true],
  capitais:['Capitais',true,'#163b3d',1.8,5,true],
  meus:['Meus dados',true,'#c93943',2.5,7,true]
}
function novoProjeto(){
  const camadas={}
  for(const [k,[nome,visivel,cor,largura,tamanho,rotulos]] of Object.entries(padroes))
    camadas[k]={nome,visivel,cor,largura,tamanho,rotulos,opacidade:1}
  return {versao:1,nome:'Brasil',tema:'claro',ordem:[...KEYS],cam:{lon:-54,lat:-15,z:1},
    filtros:{regiao:'',uf:'',min:'',max:'',br:''},camadas,estilos:{},meus:[],escala:null}
}
let P=novoProjeto()
function corCamada(k){
  const cor=P.camadas[k].cor
  if(P.tema==='escuro'&&cor===padroes[k][2])
    return ({rios:'#73dcff',capitais:'#f7fbff',rodovias:'#ffbd74',municipios:'#a7cad8'})[k]??cor
  return cor
}
function estilo(k,item){
  const camada=P.camadas[k], extra=P.estilos[k+':'+item.id]
  const s={...camada,nome:item.nome,...extra}
  if(k==='regioes'&&!s.cor)s.cor=regioesColor()[item.nome]
  if(k==='meus')s.cor=extra?.cor||item.cor||camada.cor
  if(k==='estados'&&!s.cor&&!P.camadas.regioes.visivel)s.cor=P.tema==='escuro'?'#294756':'#d9e6d8'
  if(s.cor===camada.cor&&!extra?.cor)s.cor=corCamada(k)
  return s
}
function visivel(k,x){
  const f=P.filtros
  if(!P.camadas[k].visivel)return false
  if(k==='meus')return true
  if(k==='rodovias'&&f.br&&norm(x.nome)!==norm('BR'+f.br.replace(/\D/g,'')))return false
  if(k==='capitais'||k==='municipios'){
    if(f.min!=='' && (x.pop===null||x.pop<Number(f.min)))return false
    if(f.max!=='' && (x.pop===null||x.pop>Number(f.max)))return false
  }
  if(!f.uf&&!f.regiao)return true
  const ufs=x.ufs??[x.uf||x.sigla]
  return ufs.some(uf=>(!f.uf||uf===f.uf)&&(!f.regiao||porUF.get(uf)?.regiao===f.regiao))
}
// Índice que mantém nomes, siglas e códigos quando um item recebe um apelido.
const tipos={estados:'Estado',municipios:'Município',rios:'Rio',rodovias:'Rodovia',regioes:'Região',capitais:'Capital',meus:'Meus dados'}
function indexar(k,x){
  const nome=norm(x.nome)
  const forma=k==='rios'?nome.replace(/^rio /,''):nome
  const uf=x.uf||x.sigla||''
  const chaves=[nome,forma,norm(x.id),norm(x.sigla),norm(x.nome+' '+uf)]
  if(k==='rodovias')chaves.push(norm(x.numero))
  return {k,x,chaves}
}
// Capital e município compartilham o código, mas têm geometrias e estilos distintos.
const indice=['estados','capitais','municipios','rios','rodovias','regioes'].flatMap(k=>items(k).map(x=>indexar(k,x)))
function pesquisar(valor){
  const q=norm(valor)
  if(!q)return []
  const saida=[]
  for(const registro of indice.concat(P.meus.map(x=>indexar('meus',x)))){
    let {k,x,chaves}=registro
    const apelido=P.estilos[k+':'+x.id]?.nome
    if(apelido)chaves=chaves.concat(norm(apelido))
    const peso=chaves.includes(q)?0:chaves.some(n=>n.startsWith(q))?1:chaves.some(n=>n.includes(q))?2:3
    if(peso===3)continue
    saida.push({k,item:x,peso:k==='municipios'&&q===x.id?-1:peso})
  }
  return saida.sort((a,b)=>a.peso-b.peso||Number(b.k==='estados')-Number(a.k==='estados')||Number(b.k==='capitais')-Number(a.k==='capitais')||a.item.nome.localeCompare(b.item.nome,'pt-BR')).slice(0,80)
}
function legenda(){
  const linhas=[]
  const manual=new Map()
  for(const [key,s] of Object.entries(P.estilos)){
    if(!s.cor||s.valor!=null)continue
    const [k,id]=key.split(':')
    if(k==='regioes'||!P.camadas[k]?.visivel)continue
    if(!manual.has(k))manual.set(k,new Map(items(k).map(x=>[x.id,x])))
    const item=manual.get(k).get(id)
    if(item&&visivel(k,item)&&s.opacidade!==0)linhas.push({k:'destaque',nome:s.nome||item.nome,cor:s.cor})
  }
  if(linhas.length>30)linhas.splice(30,linhas.length-30,{k:'classe',cor:'#66797e',nome:'Mais '+(linhas.length-30)+' destaques'})
  for(const k of P.ordem){
    const l=P.camadas[k]
    if(!l.visivel||!l.opacidade||!items(k).length)continue
    if(k==='regioes'&&P.camadas.estados.visivel&&P.camadas.estados.opacidade===1&&
      P.ordem.indexOf('regioes')<P.ordem.indexOf('estados')&&
      D.estados.filter(x=>visivel('estados',x)).every(x=>estilo('estados',x).cor))continue
    if(k==='regioes'&&!l.cor&&!(P.camadas.estados.visivel&&P.camadas.estados.cor)){
      for(const nome of nomesRegiao){
        const r=D.regioes.find(x=>x.nome===nome)
        if(visivel(k,r))linhas.push({k,...estilo(k,r)})
      }
    }else if(k!=='regioes'||l.cor)linhas.push({k,nome:l.nome,cor:corCamada(k)||'#627880'})
    if(k==='rodovias')linhas.push({k:'planejada',nome:'Planejada / travessia',cor:corCamada(k)})
    if(k==='municipios'){
      const sede=items(k).find(x=>!x.geometry&&visivel(k,x))
      if(sede)linhas.push({k:'sede',nome:estilo(k,sede).nome+' (sem contorno)',cor:estilo(k,sede).cor})
    }
    if(P.escala?.k===k)linhas.push({k:'classe',nome:P.escala.titulo,cor:'#757575'},...P.escala.faixas)
  }
  return linhas
}
