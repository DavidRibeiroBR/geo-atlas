// Casos funcionais do Geo Atlas. Execução por bateria.cjs em um Edge offline.
// As ações usam a interface. O projeto exportado fornece o enquadramento e
// o SVG permite contar as feições que não cabem simultaneamente na tela.
const assert=require('node:assert/strict')
const {readFileSync,writeFileSync}=require('node:fs')
const {join}=require('node:path')
const {duasTelas,quadro,camada,tudo,botao,procurar,salvar,exportar,projeto,importar}=require('./apoio.cjs')
const {observarTexto}=require('./qualidade.cjs')
const exemplo=nome=>readFileSync(join(__dirname,'../exemplos',nome),'utf8')
const camera=async p=>{await duasTelas(p);return (await projeto(p)).cam}
const legenda=p=>p.locator('#itensLegenda [data-k] span').allTextContents()
const ordem=p=>p.locator('#camadas .camada').evaluateAll(rows=>rows.map(r=>r.dataset.k))
const rotulos=async p=>{await duasTelas(p);return p.evaluate(()=>window.rotulosMedidos)}
const fecharPainel=p=>p.click('#detalhes .fechar')
const tema=(p,t)=>p.click('#temas [data-tema='+t+']')
const ponto={type:'Point',coordinates:[-56,-12]}
async function filtro(p,campos){
  await p.click('#filtros')
  for(const [k,v] of Object.entries(campos)){
    const sel='#dialogo [name='+k+']'
    if(k==='min'||k==='max')await p.fill(sel,String(v))
    else await p.selectOption(sel,v)
  }
  await botao(p,'Aplicar filtros').click()
  await p.waitForSelector('#dialogo',{state:'hidden'})
  await duasTelas(p)
}
async function estilo(p,s,posicao){
  for(const k of ['nome','cor','opacidade','largura','tamanho']){
    if(k in s)await p.fill('#dialogo [name='+k+']',String(k==='opacidade'?100*s[k]:s[k]))
  }
  if('rotulos' in s)await p.locator('[name=rotulos]').setChecked(s.rotulos)
  if(posicao!==undefined)await p.selectOption('[name=ordem]',String(posicao))
  await botao(p,'Aplicar').click()
  await p.waitForSelector('#dialogo',{state:'hidden'})
}
async function pixels(p,cor){
  await duasTelas(p)
  return p.locator('#mapa').evaluate((c,valor)=>{
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
    let n=0
    for(let i=0;i<d.length;i+=4)if((d[i]<<16|d[i+1]<<8|d[i+2])===valor)n++
    return n
  },parseInt(cor.slice(1),16))
}
async function referencia(p,esperado){
  await p.click('#detalhes summary')
  const texto=await p.innerText('#detalhes details p')
  assert.match(texto,esperado)
  assert.match(texto,/\d\d\/\d\d\/\d{4}/)
  assert.match(texto,/licença|livre utilização|domínio público/i)
  return texto
}
function semColisao(lista){
  assert(lista.length>1)
  for(let i=0;i<lista.length;i++)for(const b of lista.slice(i+1)){
    const a=lista[i]
    assert(a.x2<=b.x1||a.x1>=b.x2||a.y2<=b.y1||a.y1>=b.y2,'Sobreposição de '+a.texto+' e '+b.texto)
  }
}
async function toque(p,x,y,dois){
  const sessao=await p.context().newCDPSession(p)
  try{
    const emitir=(type,touchPoints)=>sessao.send('Input.dispatchTouchEvent',{type,touchPoints})
    const dedos=t=>dois?[{id:1,x:x-35-t,y},{id:2,x:x+35+t,y}]:[{id:1,x:x+t,y}]
    await emitir('touchStart',dedos(0))
    for(let t=10;t<=60;t+=10)await emitir('touchMove',dedos(t))
    await emitir('touchEnd',[])
  }finally{await sessao.detach()}
}

module.exports=async function({b,dados,caso,contexto,abrir,pasta,hash}){
  const foto=async p=>hash(Buffer.from((await quadro(p)).split(',')[1],'base64'))
  // Uma página de cada vez. Um caso com erro não deixa filtros, janelas ou
  // dados de teste para o próximo, nem impede a continuação da bateria.
  const teste=(c,nome,fn,medirTexto=false)=>caso(c,nome,async()=>{
    const ctx=await contexto(b)
    const ini=[dados.erros.length,dados.rede.length,dados.alertas.length]
    try{
      if(medirTexto)await ctx.addInitScript(observarTexto)
      const prova=await fn(await abrir(ctx),ctx)
      assert.deepEqual([dados.erros.slice(ini[0]),dados.rede.slice(ini[1]),dados.alertas.slice(ini[2])],[[],[],[]])
      return prova
    }finally{await ctx.close()}
  })
  const funcional=(...args)=>teste('F2',...args)
  await funcional('Busca de cada código municipal e cobertura de todas as camadas',async p=>{
    const ref=JSON.parse(readFileSync(join(__dirname,'../dados/atlas.json'),'utf8'))
    const termos=ref.municipios.map(x=>[x.id,x.nome,x.uf])
    assert.equal(new Set(termos.map(x=>x[0])).size,5571)
    const conferir=async termos=>p.evaluate(async lista=>{
      const entrada=document.querySelector('#busca'),faltas=[]
      for(const [i,[chave,nome,uf]] of lista.entries()){
        entrada.value=chave
        entrada.dispatchEvent(new Event('input',{bubbles:true}))
        const itens=Array.from(document.querySelectorAll('#resultados .resultado'))
        if(!itens.some(e=>e.querySelector('span').textContent===nome&&(!uf||e.querySelector('small').textContent.endsWith(' · '+uf))))faltas.push(chave)
        if(i%80===79)await new Promise(r=>setTimeout(r,1))
      }
      return faltas
    },termos)
    const faltas=await conferir(termos)
    assert.deepEqual(faltas,[])
    const camadas={}
    for(const [k,n] of Object.entries({estados:27,municipios:5571,rios:ref.rios.length,rodovias:ref.rodovias.length})){
      const geometrias=ref[k].filter(x=>x.geometry?.coordinates.length).length
      assert.equal(geometrias,k==='municipios'?5570:n,k)
      if(k!=='municipios')assert.deepEqual(await conferir(ref[k].map(x=>[x.nome,x.nome])),[])
      camadas[k]={itens:n,geometrias}
    }
    const regioes=Array.from(new Set(ref.estados.map(x=>x.regiao)))
    const capitais=ref.municipios.filter(x=>x.capital)
    assert.equal(capitais.length,27)
    assert.equal(regioes.length,5)
    assert.deepEqual(await conferir(regioes.map(x=>[x,x])),[])
    assert.deepEqual(await conferir(capitais.map(x=>[x.nome,x.nome,x.uf])),[])
    assert(camadas.rios.itens>=21&&camadas.rodovias.itens>=16)
    return {camadas,regioes,capitais:capitais.length,consultasPorCodigo:termos.length,faltas,sha256Termos:hash(JSON.stringify(termos))}
  })
  for(const meio of ['mouse','teclado','toque'])await funcional('Aproximar, deslocar e voltar com '+meio,async p=>{
    const r=await p.locator('#mapa').boundingBox()
    const x=Math.floor(r.x+r.width/2),y=Math.floor(r.y+r.height/2)
    const antes=await camera(p)
    const escala=()=>p.locator('#regua').evaluate(e=>e.style.width)
    const regua=await escala()
    assert.match(await p.innerText('#distancia'),/[\d.,]+ km/)
    assert(parseFloat(regua)>1)
    if(meio==='mouse'){
      await p.mouse.move(x,y)
      await p.mouse.wheel(0,-200)
    }else if(meio==='teclado'){
      await p.focus('#mapa')
      await p.keyboard.press('=')
    }else await toque(p,x,y,true)
    await p.waitForFunction(w=>document.querySelector('#regua').style.width!==w,regua)
    const zoom=await camera(p),ampliada=await escala()
    assert.notEqual(regua,ampliada)
    if(meio==='mouse'){
      await p.mouse.move(x,y)
      await p.mouse.down()
      await p.mouse.move(x+70,y,{steps:5})
      await p.mouse.up()
    }else if(meio==='teclado')await p.locator('#mapa').press('ArrowLeft')
    else await toque(p,x,y,false)
    const deslocado=await camera(p)
    assert(deslocado.lon<zoom.lon)
    assert(Math.abs(deslocado.z-zoom.z)<.01)
    if(meio==='mouse')await p.click('#inicio')
    else if(meio==='teclado')await p.locator('#mapa').press('Home')
    else await p.tap('#inicio')
    assert.deepEqual(await camera(p),antes)
    assert.equal(await escala(),regua)
    return {antes,zoom,deslocado,regua,ampliada}
  })
  await funcional('Realce ao apontar e clique em estado com dados e fonte',async p=>{
    const am=(await rotulos(p)).find(v=>v.texto==='AM')
    assert(am,'Não apareceu a sigla AM')
    const b=await p.locator('#mapa').boundingBox(),x=b.x+(am.x1+am.x2)/2,y=b.y+(am.y1+am.y2)/2
    const inicial=await foto(p)
    await p.mouse.move(x,y)
    await p.waitForSelector('#dica:visible')
    assert.equal(await p.innerText('#dica'),'Amazonas')
    const realce=await foto(p)
    assert.notEqual(realce,inicial)
    await p.mouse.click(x,y)
    assert.equal(await p.innerText('#detalhes h2'),'Amazonas')
    const painel=await p.innerText('#detalhes dl')
    for(const t of ['AM','Manaus','Norte','3.941.613 hab.','km²'])assert(painel.includes(t),painel)
    return {inicial,realce,painel,fonte:await referencia(p,/IBGE/)}
  },true)
  await funcional('Busca sem acento e enquadramento de cada tipo de item',async p=>{
    const res={}
    for(const [q,tipo,nome,dado,fonte] of [
      ['Sudeste','Região','Sudeste','MG',/IBGE/],
      ['Sao Paulo','Estado','São Paulo','44.411.238 hab.',/IBGE/],
      ['Recife','Capital','Recife','2611606',/IBGE/],
      ['Sao Jose dos Campos','Município','São José dos Campos','3549904',/IBGE/],
      ['Boa Esperanca do Norte','Município','Boa Esperança do Norte','sem dado no Censo 2022',/IBGE/],
      ['Sao Francisco','Rio','Rio São Francisco','2.696,5 km',/ANA/],
      ['BR116','Rodovia','BR-116','4.502,4 km',/DNIT/]
    ]){
      const inicial=await camera(p)
      assert.equal(await procurar(p,q,tipo),nome)
      const cam=await camera(p)
      assert.notDeepEqual(cam,inicial)
      const painel=await p.innerText('#detalhes')
      assert(painel.includes(dado),painel)
      const k={Estado:'estados',Capital:'capitais','Região':'regioes','Município':'municipios',Rio:'rios',Rodovia:'rodovias'}[tipo]
      assert((await projeto(p)).camadas[k].visivel)
      res[q]={nome,tipo,dado,cam,fonte:await referencia(p,fonte)}
      await fecharPainel(p)
      await p.click('#inicio')
    }
    return res
  })
  await funcional('Detalhes por aproximação e rótulos sem interseção',async p=>{
    await tudo(p)
    const geral=await rotulos(p)
    semColisao(geral)
    assert(!geral.some(a=>a.texto==='Campinas'))
    await procurar(p,'Campinas','Município')
    const detalhe=await rotulos(p)
    semColisao(detalhe)
    assert(detalhe.some(a=>a.texto==='Campinas'),JSON.stringify(detalhe.map(a=>a.texto)))
    return {geral:geral.map(a=>a.texto),detalhe:detalhe.map(a=>a.texto)}
  },true)
  await funcional('Medição em quilômetros conferida pelas coordenadas da tela e pela escala',async p=>{
    const b=await p.locator('#mapa').boundingBox()
    const y=Math.round(b.y+b.height/2)
    await p.click('[data-tool=medir]')
    const pos=[]
    for(const delta of [-50,50]){
      const x=Math.round(b.x+b.width/2)+delta
      await p.mouse.move(x,y)
      await duasTelas(p)
      const texto=await p.innerText('#coords')
      const m=texto.match(/([\d.]+)° ([NS]).*?([\d.]+)° ([OL])/)
      assert(m,texto)
      pos.push([Number(m[1])*(m[2]==='S'?-1:1),Number(m[3])*(m[4]==='O'?-1:1)])
      await p.mouse.click(x,y)
    }
    const [[a,b1],[c,d]]=pos,r=Math.PI/180
    const previsto=6371*Math.acos(Math.sin(a*r)*Math.sin(c*r)+Math.cos(a*r)*Math.cos(c*r)*Math.cos((d-b1)*r))
    const lido=await p.innerText('#ajudaTool')
    assert.match(lido,/ km$/)
    const decimal=s=>parseFloat(s.replaceAll('.','').replace(',','.'))
    const medido=decimal(lido)
    assert(Math.abs(previsto-medido)<.4,JSON.stringify({pos,previsto,medido}))
    const escala=decimal(await p.innerText('#distancia'))*100/parseFloat(await p.locator('#regua').evaluate(e=>e.style.width))
    assert(Math.abs(escala/previsto-1)<.02)
    await p.click('#concluir')
    assert(await p.isHidden('#instrucao'))
    return {pos,medido,previsto,escala}
  })
  await funcional('Filtros de região, UF, população e BR, com conferência do recorte',async p=>{
    const ler=async()=>{
      const svg=(await exportar(p,'svg')).toString()
      return p.evaluate(texto=>{
        const doc=new DOMParser().parseFromString(texto,'image/svg+xml')
        const n=cor=>doc.querySelectorAll('g[clip-path] path[stroke="'+cor+'"]:not([stroke-dasharray])').length
        return {estados:n('#ffffff'),municipios:n('#577584'),rodovias:n('#b44829')}
      },svg)
    }
    await filtro(p,{regiao:'Sudeste'})
    const regional=await ler()
    assert.equal(regional.estados,4)
    assert.deepEqual(await p.locator('#itensLegenda [data-k=regioes] span').allTextContents(),['Sudeste'])
    await filtro(p,{uf:'SP'})
    const estadual=await ler()
    assert.equal(estadual.estados,1)
    assert.equal((await projeto(p)).filtros.uf,'SP')
    await filtro(p,{min:1100000,max:1170000})
    assert.equal(await p.innerText('#aviso'),'1 município encontrado')
    const populacao=await ler()
    assert.equal(populacao.municipios,1)
    assert((await rotulos(p)).some(x=>x.texto==='Campinas'))
    await filtro(p,{br:'116'})
    const br=await ler()
    assert.equal(br.rodovias,1)
    assert.equal((await projeto(p)).filtros.br,'116')
    assert((await legenda(p)).includes('Rodovias federais'))
    assert.equal(await p.getAttribute(camada('rodovias')+' .olho','aria-pressed'),'true')
    await p.click('#filtros')
    await botao(p,'Limpar filtros').click()
    const geral=await ler()
    assert.equal(geral.estados,27)
    assert(geral.municipios>1&&geral.rodovias>=16)
    assert.deepEqual((await projeto(p)).filtros,{regiao:'',uf:'',min:'',max:'',br:''})
    return {regional,estadual,populacao,br,aposLimpar:geral}
  },true)
  await funcional('Ligar e desligar cada camada altera o desenho e a legenda',async p=>{
    await importar(p,'geojson',ponto)
    await tudo(p)
    const inicial=await foto(p),res={}
    for(const k of await ordem(p)){
      const olho=camada(k)+' .olho'
      const item=p.locator('#itensLegenda [data-k='+k+'] span')
      const nomes=await item.allTextContents()
      assert(nomes.length,k)
      await p.click(olho)
      assert.equal(await item.count(),0,k)
      const sem=await foto(p)
      assert.notEqual(sem,inicial,k)
      await p.click(olho)
      assert.deepEqual(await item.allTextContents(),nomes,k)
      assert.equal(await foto(p),inicial,k)
      res[k]={nomes,sem}
    }
    return {inicial,res}
  })
  await funcional('Alterar nome, rótulos, posição, opacidade, cor, espessura e tamanho das sete camadas',async p=>{
    await importar(p,'geojson',ponto)
    await tudo(p)
    const inicial=await foto(p),base=await projeto(p),res={}
    for(const k of await ordem(p)){
      const posicao=base.ordem.at(-1)===k?0:6
      const valores={nome:'Teste '+k,rotulos:!base.camadas[k].rotulos,opacidade:.68,largura:3.5,tamanho:15,cor:'#bf037d'}
      await p.click(camada(k)+' .config')
      await estilo(p,valores,posicao)
      const novaOrdem=await ordem(p)
      assert.equal(novaOrdem[6-posicao],k)
      const atual=await projeto(p)
      assert.deepEqual(atual.camadas[k],{...base.camadas[k],...valores},k)
      assert.deepEqual(atual.ordem,novaOrdem.slice().reverse())
      assert((await legenda(p)).includes(valores.nome),k)
      const depois=await foto(p)
      assert.notEqual(depois,inicial,k)
      await p.click('#desfazer')
      assert.equal(await foto(p),inicial,k)
      res[k]={valores,posicao,novaOrdem,depois}
    }
    return {inicial,res}
  })
  await funcional('Pintar e renomear uma única UF, desfazer e refazer sem alterar as demais',async p=>{
    await procurar(p,'Minas Gerais','Estado')
    const base=await projeto(p)
    const s={nome:'Minas',cor:'#ff00ff',opacidade:1,largura:3,tamanho:17}
    await p.click('#detalhes .primario')
    await estilo(p,s)
    assert.equal(await p.innerText('#detalhes h2'),s.nome)
    await fecharPainel(p)
    const pintado=await projeto(p)
    assert.deepEqual(pintado.estilos,{'estados:31':{nome:s.nome,cor:s.cor,largura:s.largura,tamanho:s.tamanho}})
    assert.deepEqual(pintado.camadas,base.camadas)
    const total=await pixels(p,s.cor)
    assert(total>1000)
    assert((await legenda(p)).includes(s.nome))
    const tela=await foto(p)
    await p.click('#desfazer')
    assert.deepEqual(await projeto(p),base)
    assert.equal(await pixels(p,s.cor),0)
    await p.click('#refazer')
    assert.deepEqual(await projeto(p),pintado)
    assert.equal(await foto(p),tela)
    return {estilos:pintado.estilos,total,tela}
  })
  await funcional('Temas claro, escuro, impressão e alto contraste',async p=>{
    const telas={}
    for(const t of ['claro','escuro','papel','contraste']){
      await tema(p,t)
      assert.equal(await p.getAttribute('body','data-tema'),t)
      assert.equal(await p.getAttribute('#temas [aria-pressed=true]','data-tema'),t)
      telas[t]=await foto(p)
    }
    assert.equal(new Set(Object.values(telas)).size,4)
    await tema(p,'claro')
    assert.equal(await foto(p),telas.claro)
    return telas
  })
  await funcional('Criar ponto, linha, área e texto com nome, cor e anotação',async p=>{
    const b=await p.locator('#mapa').boundingBox()
    const desenhos=[
      ['ponto','Point','#d907b6',[[.37,.3]]],
      ['linha','LineString','#3a1efd',[[.53,.3],[.61,.41]]],
      ['area','Polygon','#8e0182',[[.35,.62],[.43,.58],[.38,.77]]],
      ['texto','Point','#ba0761',[[.68,.32]]]
    ]
    for(const [tipo,forma,cor,pontos] of desenhos){
      const nome='Meu '+tipo,nota='Anotação de '+tipo
      const antes=await foto(p)
      await p.click('[data-tool='+tipo+']')
      for(const [x,y] of pontos)await p.mouse.click(b.x+b.width*x,b.y+b.height*y)
      if(pontos.length>1)await p.click('#concluir')
      await p.fill('[name=nome]',nome)
      await p.fill('[name=cor]',cor)
      await p.fill('[name=nota]',nota)
      await botao(p,'Adicionar').click()
      assert.equal(await p.innerText('#detalhes h2'),nome)
      assert.equal(await p.innerText('#detalhes > p'),nota)
      await fecharPainel(p)
      const x=(await projeto(p)).meus.at(-1)
      assert.deepEqual([x.tipo,x.nome,x.cor,x.nota,x.geometry.type],[tipo,nome,cor,nota,forma])
      assert.notEqual(await foto(p),antes,tipo)
      if(tipo==='area'){
        const anel=x.geometry.coordinates[0]
        assert.equal(anel.length,4)
        assert.deepEqual(anel[0],anel.at(-1))
      }
      if(tipo==='linha')assert.equal(x.geometry.coordinates.length,2)
    }
    const {meus}=await projeto(p)
    assert.equal(meus.length,4)
    return meus
  })
  await funcional('Texto junto à capital na visão nacional e ao ampliar',async p=>{
    const b=await p.locator('#mapa').boundingBox()
    await p.click('[data-tool=texto]')
    await p.mouse.click(b.x+b.width*.58,b.y+b.height*.71)
    await p.fill('[name=nome]','Meu texto')
    await p.fill('[name=cor]','#ba0761')
    await p.fill('[name=nota]','Anotação de texto')
    await botao(p,'Adicionar').click()
    await fecharPainel(p)
    const nacional=(await rotulos(p)).some(x=>x.texto==='Meu texto')
    if(!nacional)await p.screenshot({path:join(pasta,'texto-nacional.png')})
    assert.equal(await procurar(p,'Meu texto','Meus dados'),'Meu texto')
    await fecharPainel(p)
    const ampliado=(await rotulos(p)).some(x=>x.texto==='Meu texto')
    assert(ampliado)
    assert(nacional,'Texto adicionado em 58% × 71% do mapa só aparece após ampliar. Ver texto-nacional.png')
    return {nacional,ampliado}
  },true)
  await funcional('Importar os exemplos de pontos CSV e roteiro GeoJSON',async p=>{
    const inicial=await foto(p)
    await importar(p,'csv',exemplo('pontos.csv'))
    assert.equal(await p.innerText('#aviso'),'3 itens importados.')
    const pontos=await foto(p)
    assert.notEqual(pontos,inicial)
    const geo=JSON.parse(exemplo('roteiro.geojson'))
    await importar(p,'geojson',geo)
    const comGeo=await foto(p)
    assert.notEqual(comGeo,pontos)
    const {meus}=await projeto(p)
    assert.equal(meus.length,6)
    assert.deepEqual(meus.slice(0,3).map(x=>[x.nome,x.geometry.coordinates]),[
      ['Ponto A',[-47.866,-15.775]],['Ponto B',[-43.189,-22.915]],['Ponto C',[-60.012,-3.108]]
    ])
    assert.deepEqual(meus.slice(3).map(x=>[x.nome,x.geometry]),geo.features.map(x=>[x.properties.nome,x.geometry]))
    assert.equal(await procurar(p,'Percurso ilustrativo','Meus dados'),'Percurso ilustrativo')
    return {inicial,pontos,comGeo,meus}
  })
  await funcional('Colorir estados e municípios por valor e conferir faixas, pixels e painel',async p=>{
    const res={}
    for(const [k,csv,titulo,pares,busca,tipo] of [
      ['estados',exemplo('estados.csv'),'Valor por UF',[['35',42],['14',7]],'Sao Paulo','Estado'],
      ['municipios','codigo_ibge;valor\n1302603;87,5\n1301209;2','Valor por município',[['1302603',87.5],['1301209',2]],'Coari','Município']
    ]){
      await importar(p,'csv',csv)
      const {escala,estilos}=await projeto(p)
      assert.equal(escala.k,k)
      assert.equal(escala.titulo,titulo)
      assert.equal(Object.keys(estilos).length,k==='estados'?27:2)
      const nomes=await legenda(p)
      assert(nomes.includes(titulo))
      const contagens={}
      for(const faixa of escala.faixas){
        assert(nomes.includes(faixa.nome))
        contagens[faixa.cor]=await pixels(p,faixa.cor)
        assert(contagens[faixa.cor]>0,JSON.stringify(contagens))
      }
      const cores=[]
      for(const [id,valor] of pares){
        const est=estilos[k+':'+id]
        assert.equal(est.valor,valor)
        assert(contagens[est.cor]>0)
        cores.push(est.cor)
      }
      assert.notEqual(cores[0],cores[1])
      await procurar(p,busca,tipo)
      const valor=await p.locator('#detalhes dt').filter({hasText:/^Valor$/}).evaluate(e=>e.nextElementSibling.textContent)
      assert.equal(valor,k==='estados'?'42':'2')
      await fecharPainel(p)
      res[k]={escala,contagens,estilos}
    }
    return res
  })
  await funcional('Valor municipal de uma capital ao buscar pelo código IBGE',async p=>{
    await importar(p,'csv','codigo_ibge,valor\n3550308,57')
    await p.fill('#busca','3550308')
    const itens=await p.locator('.resultado').allInnerTexts()
    await p.locator('.resultado').first().click()
    assert.equal(await p.innerText('#detalhes h2'),'São Paulo')
    const painel=await p.innerText('#detalhes dl')
    assert.match(painel,/Valor\s*57/,JSON.stringify({itens,painel}))
    return {itens,painel}
  })
  await funcional('Salvar dois mapas e exportar projeto, PNG e SVG',async p=>{
    await salvar(p,'Mapa inicial')
    await tema(p,'papel')
    await salvar(p,'Mapa de impressão')
    await p.click('#abrir')
    assert(await botao(p,'Mapa inicial').isVisible())
    await botao(p,'Mapa de impressão').click()
    const copia=await projeto(p)
    assert.equal(copia.tema,'papel')
    assert.equal(copia.nome,'Mapa de impressão')
    await tema(p,'escuro')
    await importar(p,'json',copia)
    assert.equal(await p.getAttribute('body','data-tema'),'papel')
    const png=await exportar(p,'png'),svg=await exportar(p,'svg')
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    assert.match(svg.subarray(0,128).toString(),/<svg /)
    return {mapa:copia.nome,png:png.length,svg:svg.length}
  })

  await teste('F3','Resultados e ordem da lista com e sem acentos, maiúsculas ou hífen',async p=>{
    const res=[]
    for(const termos of [['Sao Paulo','SAO PAULO','São Paulo'],['BR116','BR-116']]){
      let original
      for(const q of termos){
        await p.fill('#busca',q)
        const lista=await p.locator('#resultados .resultado').evaluateAll(nodes=>nodes.map(n=>Array.from(n.children,e=>e.textContent)))
        assert(lista.length,q)
        if(!original)original=lista
        else assert.deepEqual(lista,original,q)
      }
      if(termos[0]==='BR116')assert.deepEqual(original[0],['BR-116','Rodovia'])
      else for(const tipo of ['Estado · SP','Capital · SP'])assert(original.some(([n,t])=>n==='São Paulo'&&t===tipo))
      res.push({termos,original})
    }
    return res
  })

  await teste('F4','Salvar, fechar a aba, reabrir duas versões e importar o JSON com os mesmos pixels',async(p,ctx)=>{
    await importar(p,'geojson',JSON.parse(exemplo('roteiro.geojson')))
    await importar(p,'csv','uf,valor\nSP,45\nMG,65')
    await tema(p,'escuro')
    await p.click(camada('rios')+' .config')
    await estilo(p,{nome:'Cursos de água',opacidade:.7,cor:'#83aff3'},6)
    await filtro(p,{regiao:'Sudeste',uf:'MG',br:'116',min:250000})
    await p.click('#mais')
    await p.waitForTimeout(250)
    await salvar(p,'Minas e vizinhos')
    const original=await exportar(p,'json')
    const a=JSON.parse(original),telaA=await foto(p)
    assert.equal(a.meus.length,3)
    assert.equal(a.filtros.uf,'MG')
    assert.equal(a.escala.k,'estados')
    assert.equal(a.ordem.at(-1),'rios')
    await tema(p,'contraste')
    await p.click('#inicio')
    await salvar(p,'Versão em contraste')
    const outro=await projeto(p),telaB=await foto(p)
    assert.notEqual(telaA,telaB)
    await p.close()
    p=await abrir(ctx)
    for(const [mapa,tela] of [[a,telaA],[outro,telaB]]){
      await p.click('#abrir')
      await botao(p,mapa.nome).click()
      await p.waitForSelector('#dialogo',{state:'hidden'})
      assert.deepEqual(await projeto(p),mapa)
      assert.equal(await foto(p),tela,mapa.nome)
    }
    await importar(p,'json',original.toString())
    assert.deepEqual(await projeto(p),a)
    assert.equal(await foto(p),telaA)
    writeFileSync(join(pasta,'mapa-f4.json'),original)
    return {nome:a.nome,projeto:hash(original),telaOriginalReabertaEImportada:telaA,segundaTelaReaberta:telaB}
  })

  for(const ext of ['csv','geojson','json'])await teste('F5','Avisos de '+ext.toUpperCase()+' inválido preservando projeto e imagem',async p=>{
    await importar(p,'geojson',ponto)
    await importar(p,'csv','uf,valor\nSP,20\nRJ,10')
    await tema(p,'escuro')
    const antes=await projeto(p),imagem=await foto(p)
    const casos={
      csv:[
        ['uf,valor\nAC,5\nXX,9',/registro 2.*sigla de UF/i],
        ['nome,latitude,longitude\nA,-15,-45\nB,94,-35',/registro 2.*latitude.*limites/i],
        ['uf,valor\n"SP,8',/aspas abertas/i]
      ],
      geojson:[
        ['{"type":',/JSON.*incompleto|mal formatado/i],
        [{type:'GeometryCollection',geometries:[ponto,{type:'Point',coordinates:[-45,95]}]},/coordenadas.*latitude/i],
        [{type:'Polygon',coordinates:[[[1,2],[2,3],[4,5],[6,7]]]},/feche a área/i]
      ],
      json:[
        ['{"versao":1,',/JSON.*incompleto|mal formatado/i],
        [{...antes,cam:{...antes.cam,z:-5}},/posição ou zoom.*inválido/i],
        [{...antes,camadas:{...antes.camadas,rios:{...antes.camadas.rios,opacidade:8}}},/opacidade.*Rios/i]
      ]
    }
    const avisos=[]
    for(const [valor,re] of casos[ext]){
      const aviso=await importar(p,ext,valor,false)
      assert.match(aviso,re)
      avisos.push(aviso)
      assert.deepEqual(await projeto(p),antes)
      assert.equal(await foto(p),imagem)
    }
    return {avisos,imagem,projeto:hash(JSON.stringify(antes))}
  })

  for(const ext of ['csv','geojson','json'])await teste('F6','Texto importado por '+ext.toUpperCase()+' permanece literal na busca, painel e SVG',async p=>{
    const texto='<img src=x onerror=alert(1)>'
    const dadosPonto={type:'Feature',geometry:ponto,properties:{nome:texto,nota:texto}}
    const arquivo=ext==='csv'?'nome,longitude,latitude,nota\n'+texto+',-56,-12,'+texto:
      ext==='geojson'?dadosPonto:{...await projeto(p),meus:[{id:'d1',tipo:'ponto',cor:'',geometry:ponto,nome:texto,nota:texto}]}
    await importar(p,ext,arquivo)
    assert.equal(await procurar(p,'onerror','Meus dados'),texto)
    assert.equal(await p.innerText('#detalhes > p'),texto)
    assert.equal(await p.locator('img,[onerror]').count(),0)
    const svg=(await exportar(p,'svg')).toString()
    assert(svg.includes('&lt;img src=x onerror=alert(1)&gt;'))
    assert(!svg.includes('<img '))
    await duasTelas(p)
    return {texto,formatos:['busca','painel','SVG'],alertas:dados.alertas.slice()}
  })

  await teste('F7','Abrir o SVG e o PNG e conferir mapa, legenda, amostras e créditos renderizados',async p=>{
    await importar(p,'csv',exemplo('pontos.csv'))
    await salvar(p,'Mapa & amostra')
    const nomes=await legenda(p)
    assert(nomes.includes('Rios')&&nomes.includes('Meus dados')&&nomes.includes('Estados'))
    const svg=await exportar(p,'svg'),png=await exportar(p,'png')
    assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
    writeFileSync(join(pasta,'mapa-f7.png'),png)
    writeFileSync(join(pasta,'mapa-f7.svg'),svg)
    const res=await p.evaluate(abrirImagens,{svg:svg.toString(),png:png.toString('base64')})
    assert.deepEqual(res.png,[png.readUInt32BE(16),png.readUInt32BE(20)])
    assert.equal(res.png[0]/res.svg[0],res.png[1]/res.svg[1])
    assert(res.caminhos>27&&res.amostras>=nomes.length)
    assert.equal(res.rodape[0],'Mapa & amostra · Legenda')
    assert.deepEqual(res.rodape.slice(1,-1),nomes)
    const creditos=res.rodape.at(-1)
    for(const nome of ['Fontes e créditos','IBGE','Censo 2022','ANA','DNIT','K. do Prado','Natural Earth'])assert(creditos.includes(nome),creditos)
    for(const prova of res.imagens){
      assert(prova.areaColorida>10000,JSON.stringify(prova))
      assert(prova.textos.every(n=>n>4),JSON.stringify(prova))
    }
    assert(res.fracaoDivergente<.01,'Os pixels do SVG e do PNG diferem em '+res.fracaoDivergente)
    return {...res,pngSHA256:hash(png),svgSHA256:hash(svg)}
  })
}

// Decodificação dos bytes baixados, sem usar o exportador para inspecioná-los.
// O SVG identifica cada caixa de texto. Na imagem de cada formato verificamos
// a tinta dentro dessas caixas e comparamos os dois mapas na mesma resolução.
async function abrirImagens({svg,png}){
  const doc=new DOMParser().parseFromString(svg,'image/svg+xml')
  if(doc.querySelector('parsererror')||doc.documentElement.localName!=='svg')throw Error('SVG inválido')
  const [mapa,rodape]=doc.documentElement.querySelectorAll(':scope > g')
  const linhas=[...rodape.querySelectorAll('text')]
  const imagens=[]
  for(const blob of [new Blob([svg],{type:'image/svg+xml'}),new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'})]){
    const url=URL.createObjectURL(blob)
    try{
      const img=new Image()
      img.src=url
      await img.decode()
      imagens.push(img)
    }finally{URL.revokeObjectURL(url)}
  }
  const [vetor,raster]=imagens
  const w=raster.naturalWidth,h=raster.naturalHeight,fator=w/vetor.naturalWidth
  const limite=Number(mapa.querySelector('rect').getAttribute('height'))*fator
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const provas=[]
  let primeira,diferentes=0
  for(const img of imagens){
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(img,0,0,w,h)
    const d=ctx.getImageData(0,0,w,h).data
    let areaColorida=0
    for(let i=0;i<d.length;i+=4){
      if(i<4*w*limite&&d[i+3]>200&&Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])>40)areaColorida++
      if(primeira&&[0,1,2,3].some(k=>Math.abs(primeira[i+k]-d[i+k])>8))diferentes++
    }
    const textos=linhas.map(l=>{
      const tam=Number(l.getAttribute('font-size')),peso=l.getAttribute('font-weight')
      ctx.font=peso+' '+tam+'px Segoe UI, Arial, sans-serif'
      const largura=Math.ceil(ctx.measureText(l.textContent).width*fator)
      const x=Number(l.getAttribute('x'))*fator,y=Number(l.getAttribute('y'))*fator
      if(x<0||y-tam*fator<limite||x+largura>w||y>=h)return 0
      let tinta=0
      for(let b=Math.floor(y-tam*fator);b<y;b++)for(let a=Math.floor(x);a<x+largura;a++){
        const i=(b*w+a)*4
        if(d[i+3]>200&&Math.max(d[i],d[i+1],d[i+2])<150)tinta++
      }
      return tinta
    })
    provas.push({areaColorida,textos})
    primeira=d
  }
  return {png:[w,h],svg:[vetor.naturalWidth,vetor.naturalHeight],caminhos:mapa.querySelectorAll('path').length,
    amostras:rodape.querySelectorAll('path,rect').length,rodape:linhas.map(l=>l.textContent),
    imagens:provas,fracaoDivergente:diferentes/(w*h)}
}
