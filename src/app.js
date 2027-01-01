// Liga as ações dos painéis ao motor de desenho e ao editor.
const el=(tag,texto,classe)=>{
  const node=document.createElement(tag)
  if(texto!=null)node.textContent=texto
  if(classe)node.className=classe
  return node
}
const simbolos={
  eye:'<path d="M2 12Q12 -4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="m3 3 18 18M10 5q7-1 12 7l-3 4M6 6l-4 6q6 9 15 5M10 10a3 3 0 0 0 4 4"/>',
  settings:'<path d="M3 7h9m4 0h5M3 17h4m4 0h10"/><circle cx="14" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  edit:'<path d="m4 16 13-13 4 4L8 20l-5 1Zm10-10 4 4"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  target:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/><circle cx="12" cy="12" r="1.5"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
  upload:'<path d="M4 15v5h16v-5M12 15V3m-5 5 5-5 5 5"/>',
  download:'<path d="M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5"/>',
  trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7"/>',
  save:'<path d="M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8"/>',
  map:'<path d="m2 5 7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16m6-14v16"/>',
  pin:'<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>'
}
function icon(key){return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(simbolos[key]||'')+'</svg>'}
function botao(nome,acao,classe,simbolo,soIcone=false){
  const b=el('button',null,classe)
  b.type='button'
  if(simbolo)b.innerHTML=icon(simbolo)
  b.title=nome
  if(soIcone)b.setAttribute('aria-label',nome)
  else b.append(nome)
  b.onclick=acao
  return b
}
let timerAviso
function aviso(msg){
  const box=$('aviso')
  box.hidden=false
  box.textContent=msg
  clearTimeout(timerAviso)
  timerAviso=setTimeout(()=>box.hidden=true,4600)
}
function modal(titulo){
  $('tituloModal').textContent=titulo
  const corpo=$('conteudo')
  corpo.replaceChildren()
  if(!$('dialogo').open)$('dialogo').showModal()
  $('dialogo').scrollTop=0
  return corpo
}
function fechar(){ $('dialogo').close() }
function fontes(){
  const box=modal('Fontes e licenças')
  for(const k of ['regioes','estados','municipios','capitais','rios','rodovias','paises']){
    box.append(el('h3',k==='paises'?'Países vizinhos':padroes[k][0]),el('p',D.fontes[k]))
  }
  box.append(el('h3','Coordenadas das sedes'),el('p',D.licenca))
}
function dadosItem(k,item){
  const dados=[]
  const campo=(nome,v)=>{if(v!==undefined&&v!==null&&v!=='')dados.push([nome,String(v)])}
  if(item.sigla)campo('Sigla',item.sigla)
  if(item.uf)campo('Estado',porUF.get(item.uf)?.nome+' · '+item.uf)
  if(item.regiao)campo('Região',item.regiao)
  if(item.ufs)campo('UFs',item.ufs.join(' · '))
  if(typeof item.capital==='string')campo('Capital',item.capital)
  if(item.pop!=null)campo('Censo 2022',fmt(item.pop)+' hab.')
  if(item.area)campo('Área',fmt(item.area)+' km²')
  if(item.km)campo('Extensão',fmt(item.km)+' km')
  if(k==='estados'||item.uf)campo('Código IBGE',item.id)
  if(item.uf)campo('Sede',item.lat.toFixed(4)+'°, '+item.lon.toFixed(4)+'°')
  const valor=estilo(k,item).valor
  if(k==='capitais')campo('Valor municipal',P.estilos['municipios:'+item.id]?.valor)
  else campo('Valor',valor)
  return dados
}
let selecao=null,ferramenta='navegar',rascunho=[]
const anteriores=[],proximos=[]
const mobile=()=>matchMedia('(max-width: 800px)').matches
function menuLateral(abrir){
  const classe=mobile()?'menu':'recolhido'
  const on=abrir===undefined?!document.body.classList.contains(classe):mobile()?abrir:!abrir
  document.body.classList.toggle(classe,on)
  $('menu').setAttribute('aria-expanded',String(mobile()?on:!on))
  $('cortina').hidden=!(mobile()&&on)
  $('lateral').inert=mobile()?!on:on
}
function fecharPainel(){
  selecao=null
  $('detalhes').hidden=true
  if(mobile())menuLateral(false)
  M.draw()
}
function detalhes(){
  const box=$('detalhes')
  if(!selecao){box.hidden=true;return}
  const {k,item}=selecao
  const s=estilo(k,item)
  const h=el('header')
  h.append(el('small',tipos[k]),botao('Fechar detalhes',()=>{fecharPainel();$('mapa').focus()},'fechar','close',true))
  box.replaceChildren(h,el('h2',s.nome))
  const dl=el('dl')
  for(const [t,v] of dadosItem(k,item))dl.append(el('dt',t),el('dd',v))
  box.append(dl)
  if(item.nota)box.append(el('p',item.nota))
  const a=el('div',null,'acoes')
  a.append(botao('Editar estilo',()=>E.item(k,item),'primario','edit'),botao('Centralizar',()=>M.focus(k,item),'','target'))
  box.append(a)
  const ref=el('details'), sum=el('summary','Fonte e licença')
  ref.append(sum,el('p',D.fontes[k]||'Dados adicionados neste projeto.'))
  box.append(ref)
  box.hidden=false
  box.scrollTop=0
}
function selecionar(k,item,voar=false){
  if(!k||!item){fecharPainel();return}
  if(mobile())menuLateral(false)
  if(voar){
    const precisa=!visivel(k,item)
    if(precisa)mudar(()=>{
      P.camadas[k].visivel=true
      if(!visivel(k,item)){P.filtros=novoProjeto().filtros;aviso('Filtros removidos para mostrar o resultado.')}
    })
    M.focus(k,item)
  }
  selecao={k,item}
  detalhes()
  M.draw()
}
function registro(pilha){
  pilha.push(JSON.stringify(P))
  let bytes=0
  for(let i=pilha.length-1;i>=0;i--){
    bytes+=pilha[i].length
    if(pilha.length-i>50||bytes>16000000){pilha.splice(0,i+1);break}
  }
}
function mudar(fn){
  const antes=JSON.stringify(P)
  registro(anteriores)
  try {fn()} catch(e){ P=JSON.parse(antes);anteriores.pop();throw e }
  proximos.length=0
  atualizar()
}
function substituir(projeto){
  anteriores.length=proximos.length=0
  selecao=null
  P=projeto
  fechar()
  modo('navegar')
  atualizar()
}
function voltar(pilha,destino){
  if(!pilha.length)return
  registro(destino)
  // Salvar uma cópia escolhe o destino atual. O histórico desfaz somente edições.
  const nome=P.nome
  P=JSON.parse(pilha.pop())
  P.nome=nome
  selecao=null
  modo('navegar')
  atualizar()
}
function amostra(k,cor){
  const s=el('i',null,'amostra')
  s.setAttribute('aria-hidden','true')
  s.style.setProperty('--cor',cor||'#587c7b')
  s.style.color=cor||'#587c7b'
  if(k==='regioes'&&!cor)s.style.background='conic-gradient('+Object.values(regioesColor()).join(',')+')'
  else if(k==='estados'||k==='municipios'){
    s.style.border='1.8px solid currentColor'
    if(k==='municipios')s.style.background='repeating-linear-gradient(45deg,transparent 0 3px,currentColor 3px 4px)'
    else s.style.backgroundColor=cor||'transparent'
  }else if(['rios','rodovias','planejada'].includes(k)){
    s.style.background='none'
    s.innerHTML='<svg viewBox="0 0 20 16" width="100%" height="100%" fill="none" aria-hidden="true"><path d="'+(k==='rios'?'M1 12Q4 2 10 8T19 4':'M1 13 7 6 12 9 19 2')+'" stroke="currentColor" stroke-linecap="round" stroke-width="2.5" '+(k==='planejada'?'stroke-dasharray="3 3"':'')+'/></svg>'
  }else{
    s.style.backgroundColor=cor
    if(k==='capitais'||k==='meus'||k==='sede')s.style.borderRadius='50%'
    if(k==='sede'){s.style.height='7px';s.style.width='7px'}
  }
  return s
}
function layers(){
  const old=document.activeElement
  const focusKey=old?.closest('.camada')?.dataset.k
  const parent=$('camadas')
  parent.replaceChildren()
  for(const k of P.ordem.slice().reverse()){
    const l=P.camadas[k],row=el('div',null,'camada'+(l.visivel?'':' desligada'))
    row.dataset.k=k
    const toggle=()=>mudar(()=>{
      l.visivel=!l.visivel
      if(!l.visivel&&selecao?.k===k)selecao=null
    })
    const btn=botao(l.nome,toggle,'nome')
    btn.replaceChildren(el('span',l.nome))
    btn.setAttribute('aria-pressed',String(l.visivel))
    const eye=botao((l.visivel?'Ocultar ':'Mostrar ')+l.nome,toggle,'olho',l.visivel?'eye':'eyeOff',true)
    eye.setAttribute('aria-pressed',String(l.visivel))
    row.append(amostra(k,corCamada(k)),btn,botao('Configurar '+l.nome,()=>E.camada(k),'config','settings',true),eye)
    parent.append(row)
    if(focusKey===k)row.querySelector('.'+old.classList[0])?.focus({preventScroll:true})
  }
  const lista=$('itensLegenda')
  lista.replaceChildren()
  for(const {k,cor,nome} of legenda()){
    const row=el('div')
    row.dataset.k=k||'classe'
    const s=amostra(k==='regioes'?'cor':k,cor)
    row.append(s,el('span',nome))
    lista.append(row)
  }
  if(!lista.childElementCount)lista.append(el('span','Nenhuma camada visível'))
  $('filtros').classList.toggle('ativo',Object.values(P.filtros).some(x=>x!==''))
}
function atualizar(){
  document.body.dataset.tema=P.tema
  document.querySelectorAll('#temas [data-tema]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tema===P.tema)))
  $('desfazer').disabled=!anteriores.length
  $('refazer').disabled=!proximos.length
  if(selecao){
    const novo=items(selecao.k).find(x=>x.id===selecao.item.id)
    if(!novo||!visivel(selecao.k,novo))selecao=null
    else selecao.item=novo
  }
  layers()
  detalhes()
  M.draw()
}
const busca=$('busca'),lista=$('resultados')
function ocultarLista(){
  lista.hidden=true
  busca.setAttribute('aria-expanded','false')
  busca.removeAttribute('aria-activedescendant')
}
function buscar(){
  lista.replaceChildren()
  if(!norm(busca.value)){ocultarLista();return}
  const hits=pesquisar(busca.value)
  for(const {k,item} of hits){
    const r=botao('',()=>{
      busca.value=''
      ocultarLista()
      modo('navegar')
      selecionar(k,item,true)
      $('mapa').focus({preventScroll:true})
    },'resultado')
    r.append(el('span',estilo(k,item).nome),el('small',[tipos[k],item.uf||item.sigla].filter(Boolean).join(' · ')))
    lista.append(r)
  }
  if(!hits.length)lista.append(el('p','Nenhum resultado encontrado.'))
  lista.hidden=false
  busca.setAttribute('aria-expanded','true')
}
busca.addEventListener('input',buscar)
busca.addEventListener('focus',buscar)
busca.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ocultarLista();busca.value=''}
  if(!lista.hidden&&['Enter','ArrowDown'].includes(e.key)){
    e.preventDefault()
    const alvo=lista.querySelector('button')
    if(e.key==='Enter')alvo?.click()
    else alvo?.focus()
  }
})
lista.addEventListener('keydown',e=>{
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||busca).focus()}
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='Escape'){busca.focus();ocultarLista()}
})
for(const ev of ['pointerdown','focusin'])document.addEventListener(ev,e=>{if(!lista.contains(e.target)&&e.target!==busca)ocultarLista()})
function modo(nome){
  ferramenta=nome
  rascunho=[]
  if(nome!=='navegar')fecharPainel()
  for(const b of document.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(nome===b.dataset.tool))
  $('mapa').style.cursor=nome==='navegar'?'grab':'crosshair'
  instrucao()
  M.draw()
}
function instrucao(){
  $('instrucao').hidden=ferramenta==='navegar'
  const dicas={ponto:'Clique no mapa para marcar um ponto.',texto:'Clique para posicionar o texto.',linha:'Marque os pontos da linha.',area:'Marque ao menos três vértices.',medir:'Marque dois ou mais pontos.'}
  let texto=dicas[ferramenta]||''
  if(ferramenta==='medir'&&rascunho.length>1){
    let total=0
    for(let i=1;i<rascunho.length;i++){
      const [a,b]=rascunho[i-1],[x,y]=rascunho[i],r=Math.PI/180
      const h=Math.sin((y-b)*r/2)**2+Math.cos(b*r)*Math.cos(y*r)*Math.sin((x-a)*r/2)**2
      total+=12742.0176*Math.asin(Math.min(1,Math.sqrt(h)))
    }
    texto=total<1?fmt(Math.round(total*1000))+' m':fmt(+total.toFixed(2))+' km'
  }
  $('ajudaTool').textContent=texto
  $('concluir').hidden=['ponto','texto','navegar'].includes(ferramenta)
  $('concluir').disabled=rascunho.length<(ferramenta==='area'?3:2)
}
function concluir(){
  const nome=ferramenta, pontos=rascunho
  if(nome==='navegar')return
  modo('navegar')
  if(nome!=='medir')E.desenho(nome,pontos)
}
function cliqueMapa(lon,lat,hit){
  if(mobile()&&document.body.classList.contains('menu')){menuLateral(false);return}
  if(ferramenta==='navegar'){selecionar(hit?.k,hit?.item);return}
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85||Math.abs(lon)>180){aviso('Escolha uma posição dentro do mapa.');return}
  if(rascunho.at(-1)?.join() === [lon,lat].join())return
  rascunho.push([lon,lat])
  if(ferramenta==='ponto'||ferramenta==='texto')concluir()
  else{instrucao();M.draw()}
}
function legendaAberta(abrir){
  $('legendar').setAttribute('aria-expanded',String(abrir))
  $('itensLegenda').hidden=!abrir
}
function ajustar(){
  document.body.classList.remove('menu','recolhido')
  menuLateral(!mobile())
  legendaAberta(!mobile())
}
$('menu').onclick=()=>{
  if(selecao&&!mobile()){fecharPainel();menuLateral(true)}
  else{if(selecao)fecharPainel();menuLateral()}
}
$('cortina').onclick=()=>menuLateral(false)
$('legendar').onclick=()=>{legendaAberta($('itensLegenda').hidden);M.draw()}
$('fechar').onclick=fechar
$('dialogo').addEventListener('click',e=>{
  if(e.target!==$('dialogo'))return
  const b=$('dialogo').getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)fechar()
})
$('desfazer').onclick=()=>voltar(anteriores,proximos)
$('refazer').onclick=()=>voltar(proximos,anteriores)
for(const id of ['salvar','abrir','importar','exportar'])$(id).onclick=()=>E[id]()
$('fontes').onclick=fontes
$('mais').onclick=()=>M.zoom(1.5)
$('menos').onclick=()=>M.zoom(1/1.5)
$('inicio').onclick=()=>{fecharPainel();modo('navegar');M.home()}
$('cancelar').onclick=()=>modo('navegar')
$('concluir').onclick=concluir
for(const b of document.querySelectorAll('#temas [data-tema]'))b.onclick=()=>mudar(()=>P.tema=b.dataset.tema)
for(const b of document.querySelectorAll('[data-tool]'))b.onclick=()=>{
  modo(b.dataset.tool)
  $('mapa').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
  if($('dialogo').open||e.defaultPrevented||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return
  if(e.key==='Escape'){fecharPainel();modo('navegar');ocultarLista();$('mapa').focus()}
  if(e.key==='/'&&!e.ctrlKey){e.preventDefault();busca.focus()}
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault()
    $(e.key.toLowerCase()==='y'||e.shiftKey?'refazer':'desfazer').click()
  }
})
matchMedia('(max-width: 800px)').addEventListener('change',ajustar)
ajustar()
M.init()
modo('navegar')
atualizar()
// A primeira cena e a escala são calculadas no quadro agendado por M.draw().
requestAnimationFrame(()=>{document.body.dataset.pronto='sim'})
function abrirFiltros(){
  const box=modal('Filtros do mapa')
  const form=el('form'), f=P.filtros
  const grupo=el('div',null,'grade')
  function lista(rotulo,nome,opcoes,tudo){
    const lab=el('label',rotulo,'campo'),s=el('select')
    s.name=nome
    s.append(new Option(tudo,''))
    for(const [v,t] of opcoes)s.append(new Option(t,v))
    s.value=f[nome]
    lab.append(s);form.append(lab)
    return s
  }
  const regiao=lista('Região','regiao',nomesRegiao.map(r=>[r,r]),'Todas as regiões')
  const uf=lista('Estado','uf',[...D.estados].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).map(x=>[x.sigla,x.nome]),'Todas as UFs')
  function limitarUF(){
    for(const op of uf.options){
      const desativar=Boolean(op.value&&regiao.value&&porUF.get(op.value).regiao!==regiao.value)
      op.hidden=op.disabled=desativar
      if(desativar&&op.selected)uf.value=''
    }
  }
  limitarUF()
  regiao.onchange=limitarUF
  const br=lista('Rodovia federal','br',D.rodovias.map(x=>[x.numero,x.nome]),'Todas as BRs')
  function populacao(rotulo,k){
    const lab=el('label',rotulo,'campo'),s=el('input')
    s.type='number';s.min='0';s.max='999999999';s.name=k;s.value=f[k];s.placeholder='Sem limite'
    lab.append(s);grupo.append(lab)
    return s
  }
  const min=populacao('Mínimo','min'), max=populacao('Máximo','max')
  const erro=el('p','','erro')
  erro.setAttribute('role','alert')
  const ac=el('div',null,'acoes')
  const aplicar=botao('Aplicar filtros',null,'primario')
  aplicar.type='submit'
  ac.append(botao('Limpar filtros',()=>{
    mudar(()=>P.filtros=novoProjeto().filtros)
    fechar();fecharPainel();M.home()
  }),aplicar)
  form.append(el('h3','Habitantes por município'),grupo,erro,ac)
  form.onsubmit=e=>{
    e.preventDefault()
    if(max.value&&+min.value>+max.value){erro.textContent='O mínimo deve ser menor ou igual ao máximo.';return}
    const filtro={regiao:regiao.value,uf:uf.value,br:br.value,min:min.value,max:max.value}
    mudar(()=>{
      P.filtros=filtro
      if(filtro.br)P.camadas.rodovias.visivel=true
      if(filtro.min||filtro.max)P.camadas.municipios.visivel=true
      if(filtro.uf)P.camadas.estados.visivel=true
    })
    fechar();fecharPainel()
    if(filtro.uf)M.focus('estados',porUF.get(filtro.uf))
    else if(filtro.regiao)M.focus('regioes',D.regioes.find(x=>x.nome===filtro.regiao))
    else if(filtro.br)M.focus('rodovias',D.rodovias.find(x=>x.numero===filtro.br))
    else M.home()
    if(filtro.min||filtro.max){
      const n=D.municipios.filter(x=>visivel('municipios',x)).length
      aviso(fmt(n)+(n===1?' município encontrado':' municípios encontrados'))
    }else if(filtro.br&&!D.rodovias.some(x=>visivel('rodovias',x)))aviso('A BR não passa pelo recorte escolhido.')
  }
  box.append(form)
}
$('filtros').onclick=abrirFiltros
