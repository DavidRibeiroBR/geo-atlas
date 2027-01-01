const assert=require('node:assert/strict')
const {join}=require('node:path')
const {duasTelas,camada,tudo,procurar,quadro}=require('./apoio.cjs')

// Conta desenhos que efetivamente chegaram ao canvas visível, com transformação
// diferente do quadro anterior. Um rAF ocioso não conta como movimento.
async function movimento(p,tipo){
  const box=await p.locator('#mapa').boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  await p.mouse.move(x,y)
  await p.evaluate(()=>document.querySelector('#mapa').addEventListener('pointerdown',e=>window.idPonteiro=e.pointerId,{once:true}))
  if(tipo==='arrasto')await p.mouse.down()
  await duasTelas(p)
  const amostra=await p.evaluate(async({tipo,x,y})=>{
    const c=document.querySelector('#mapa'),ctx=c.getContext('2d')
    const original=ctx.drawImage,marcas=[]
    let anterior
    ctx.drawImage=function(...args){
      const resp=original.apply(this,args),atual=args.slice(1).join(',')
      if(atual!==anterior)marcas.push(performance.now())
      anterior=atual
      return resp
    }
    const inicio=performance.now()
    let eventos=0
    await new Promise(resolve=>{
      function passo(){
        const t=performance.now()-inicio
        if(t>=2400)return resolve()
        const mov=Math.sin(t*Math.PI/600)
        const ev=tipo==='arrasto'?
          new PointerEvent('pointermove',{pointerType:'mouse',pointerId:window.idPonteiro,buttons:1,clientX:x+125*mov,clientY:y+60*Math.cos(t*Math.PI/600)}):
          new WheelEvent('wheel',{deltaY:(t%1200)<600?-14:14,clientX:x,clientY:y,cancelable:true})
        c.dispatchEvent(ev)
        eventos++
        requestAnimationFrame(passo)
      }
      requestAnimationFrame(passo)
    })
    const ms=performance.now()-inicio
    ctx.drawImage=original
    const intervalos=marcas.slice(1).map((v,i)=>Math.round(v-marcas[i]))
    return {tipo,eventos,quadros:marcas.length,ms:Math.round(ms),fps:+(marcas.length*1000/ms).toFixed(2),
      pausaMaximaMs:Math.max(0,...intervalos),intervalos}
  },{tipo,x,y})
  if(tipo==='arrasto')await p.mouse.up()
  await p.click('#inicio')
  await duasTelas(p)
  return amostra
}

// Inspeciona os elementos ativos. Menus ou modais intencionais substituem os
// controles de fundo. Um controle em área rolável precisa ser alcançável.
function layout(){
  const sel=document.querySelector('dialog[open]')?'#dialogo':document.body.classList.contains('menu')?'#lateral':'body'
  const raiz=document.querySelector(sel),falhas=[]
  const aparece=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'
  const nome=e=>e.id||e.title||e.name||e.innerText?.trim().slice(0,40)||e.tagName
  let controles=0,textos=0
  for(const e of raiz.querySelectorAll('button,input,select,textarea,summary')){
    if(!aparece(e)||e.closest('[inert]')||e.id==='cortina')continue
    controles++
    e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
    const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
    if(!e.contains(document.elementFromPoint(x,y)))falhas.push('Coberto '+nome(e)+' por '+nome(document.elementFromPoint(x,y)||document.body))
    if(r.x<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5)falhas.push('Fora da tela '+nome(e))
  }
  for(const e of raiz.querySelectorAll('h1,h2,h3,p,label,span,small,button,dd,dt,summary,output,div,.escala,dialog')){
    if(!aparece(e)||!e.clientWidth)continue
    if(e.scrollWidth>e.clientWidth+1)falhas.push('Excesso horizontal '+nome(e))
    if(!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue
    textos++
    if(e.scrollHeight>e.clientHeight+1&&getComputedStyle(e).overflowY!=='auto')falhas.push('Excesso vertical '+nome(e))
  }
  if(document.documentElement.scrollWidth>innerWidth)falhas.push('Documento largo demais')
  return {controles,textos,falhas}
}

// As cores computadas incluem tema, placeholder e estado dos botões. Para
// textos cartográficos, mede a tinta sobre a borda ou o fundo sob o centro.
function contraste(){
  const pares=new Map()
  const rgb=cor=>{
    if(cor.startsWith('#'))return [1,3,5].map(i=>parseInt(cor.slice(i,i+2),16))
    const valores=cor.match(/[\d.]+/g).map(Number)
    return cor.startsWith('color(srgb')?valores.slice(0,3).map(x=>Math.round(x*255)):valores.slice(0,3)
  }
  const luz=cor=>rgb(cor).reduce((acc,v,i)=>{
    const x=v/255
    return acc+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  },0)
  function incluir(fg,bg,qual){
    if(!fg||!bg||pares.has(fg+bg))return
    const a=luz(fg),b=luz(bg)
    const razao=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
    pares.set(fg+bg,{fg,bg,qual,razao:+razao.toFixed(4),ok:razao>=4.5})
  }
  for(const e of document.querySelectorAll('body *')){
    if(!e.getClientRects().length||getComputedStyle(e).visibility!=='visible'||e.closest('svg'))continue
    const texto=Array.from(e.childNodes).find(n=>n.nodeType===3&&n.textContent.trim())?.textContent.trim()||e.name
    if(!texto&&!e.placeholder)continue
    let bg
    for(let n=e;n;n=n.parentElement){
      bg=getComputedStyle(n).backgroundColor
      if(bg!=='rgba(0, 0, 0, 0)')break
    }
    incluir(getComputedStyle(e).color,bg,texto||e.id)
    if(e.placeholder)incluir(getComputedStyle(e,'::placeholder').color,bg,'Dica '+e.placeholder)
  }
  for(const r of window.rotulosMedidos||[])incluir(r.fg,r.bg,'Mapa '+r.texto)
  const lista=Array.from(pares.values()).sort((a,b)=>a.razao-b.razao)
  return {minimo:lista[0],pares:lista.length,falhas:lista.filter(v=>!v.ok)}
}

function observarTexto(){
  const proto=CanvasRenderingContext2D.prototype
  const pintar=proto.fillText,contorno=proto.strokeText,limpar=proto.fillRect
  let halo=null
  window.rotulosMedidos=[]
  proto.fillRect=function(...args){
    if(!this.canvas.isConnected&&args[2]>=this.canvas.width*.8)window.rotulosMedidos=[]
    return limpar.apply(this,args)
  }
  proto.strokeText=function(t,x,y,...args){
    halo={t,x,y,cor:this.strokeStyle}
    return contorno.call(this,t,x,y,...args)
  }
  proto.fillText=function(t,x,y,...args){
    const m=this.measureText(t),p=this.getTransform().transformPoint({x,y})
    const bg=halo&&halo.t===t&&halo.x===x&&halo.y===y?halo.cor:'rgb('+Array.from(this.getImageData(p.x,p.y,1,1).data).slice(0,3).join(',')+')'
    window.rotulosMedidos.push({texto:t,fg:this.fillStyle,bg,x1:x-m.actualBoundingBoxLeft,x2:x+m.actualBoundingBoxRight,y1:y-m.actualBoundingBoxAscent,y2:y+m.actualBoundingBoxDescent})
    halo=null
    return pintar.call(this,t,x,y,...args)
  }
}

module.exports=async function({b,dados,caso,contexto,abrir,ativo,pasta,hash}){
  if(ativo('Q2')){
    const ctx=await contexto(b)
    try{
      const p=await abrir(ctx)
      dados.camadasQ2=await tudo(p)
      dados.fps=[]
      for(const tipo of ['arrasto','zoom'])await caso('Q2',tipo+' com todas as camadas em 1366×768',async()=>{
        const amostra=await movimento(p,tipo)
        dados.fps.push(amostra)
        console.log(tipo,amostra.fps,'fps')
        assert(amostra.fps>=30,JSON.stringify(amostra))
        return {fps:amostra.fps,quadros:amostra.quadros,ms:amostra.ms}
      })
    }finally{await ctx.close()}
  }
  if(ativo('Q3'))for(const [w,h] of [[1920,1080],[1366,768],[390,844]]){
    await caso('Q3','Texto e controles em '+w+'×'+h,async()=>{
      const ctx=await contexto(b,w,h)
      try{
        const p=await abrir(ctx),telas={}
        async function conferir(titulo){
          await duasTelas(p)
          telas[titulo]=await p.evaluate(layout)
        }
        const captura=await p.screenshot({path:join(pasta,w+'x'+h+'.png')})
        await conferir('início')
        if(w===390)await p.tap('#menu')
        await conferir('camadas')
        await p.click(camada('estados')+' .config')
        await conferir('estilos')
        await p.click('#fechar')
        for(const k of ['filtros','importar','fontes']){
          await p.click('#'+k)
          await conferir(k)
          await p.click('#fechar')
        }
        if(w===390)await p.tap('#menu')
        await procurar(p,'Boa Esperança do Norte','Município')
        await conferir('detalhes')
        await p.click('#detalhes .fechar')
        await p.click('#inicio')
        if(w===390)await p.tap('#legendar')
        await p.click('[data-tool=medir]')
        await conferir('legenda e medição')
        await p.click('#cancelar')
        for(const k of ['salvar','abrir','exportar']){
          await p.click('#'+k)
          await conferir(k)
          await p.click('#fechar')
        }
        const falhas=Object.entries(telas).filter(([,s])=>s.falhas.length)
        assert.deepEqual(falhas,[])
        return {telas,capturaSHA256:hash(captura)}
      }finally{await ctx.close()}
    })
  }
  await caso('Q4','Controles pelo teclado e navegação sem mouse',async()=>{
    const ctx=await contexto(b)
    try{
      const p=await abrir(ctx)
      const tecla=x=>p.keyboard.press(x)
      // Habilita Desfazer e Refazer com o teclado antes de enumerar a ordem.
      await tecla('/')
      await p.keyboard.type('Recife')
      await tecla('ArrowDown')
      await tecla('Enter')
      assert.equal(await p.innerText('#detalhes h2'),'Recife')
      await tecla('Escape')
      await tecla('Home')
      const largura=()=>p.locator('#regua').evaluate(r=>r.style.width)
      const inicial=await largura()
      await tecla('=')
      await duasTelas(p)
      assert.notEqual(await largura(),inicial)
      const loc=await p.innerText('#coords')
      await tecla('ArrowRight')
      await duasTelas(p)
      assert.notEqual(await p.innerText('#coords'),loc)
      await tecla('-')
      await tecla('Home')
      await duasTelas(p)
      assert.equal(await largura(),inicial)
      const ir=async(sel,limite=65)=>{
        for(let i=0;i<limite;i++){
          if(await p.evaluate(s=>document.activeElement?.matches(s),sel))return
          await tecla('Tab')
        }
        throw Error('Tab não alcançou '+sel)
      }
      await ir(camada('rios')+' .olho')
      await tecla('Space')
      await tecla('Control+z')
      assert.equal(await p.getAttribute(camada('rios')+' .olho','aria-pressed'),'true')
      await tecla('Control+y')
      assert.equal(await p.getAttribute(camada('rios')+' .olho','aria-pressed'),'false')
      await ir(camada('rios')+' .olho')
      await tecla('Space')
      await tecla('Control+z')
      const roteiro=await p.evaluate(()=>{
        const itens=Array.from(document.querySelectorAll('button:enabled,input,select,textarea,summary,canvas[tabindex]')).filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible')
        window.pendentes=new Set(itens)
        document.addEventListener('focusin',e=>window.pendentes.delete(e.target))
        return itens.length
      })
      for(let i=0;i<roteiro+3;i++)await tecla('Tab')
      const faltas=await p.evaluate(()=>Array.from(window.pendentes,x=>x.id||x.title||x.innerText))
      assert.deepEqual(faltas,[])
      await ir('[data-tool=ponto]')
      await tecla('Enter')
      await tecla('Enter')
      await ir('input[name=nome]')
      await tecla('Control+a')
      await p.keyboard.type('Via teclado')
      await tecla('Enter')
      assert.equal(await p.innerText('#detalhes h2'),'Via teclado')
      await tecla('Escape')
      await ir('#exportar')
      await tecla('Enter')
      await ir('#dialogo button.primario')
      await tecla('Escape')
      assert(!(await p.isVisible('#dialogo')))
      return {controlesVisitados:roteiro,atalhos:['/','ArrowDown','Enter','Escape','=','-','Home','ArrowRight','Space','Ctrl+Z','Ctrl+Y','Tab']}
    }finally{await ctx.close()}
  })
  await caso('Q4','Contraste de textos e rótulos nos quatro temas',async()=>{
    const ctx=await contexto(b)
    try{
      await ctx.addInitScript(observarTexto)
      const p=await abrir(ctx)
      const medidas={}
      const conferir=async nome=>{
        await duasTelas(p)
        medidas[nome]=await p.evaluate(contraste)
      }
      await tudo(p)
      for(const tema of ['claro','escuro','papel','contraste']){
        await p.click('#temas [data-tema='+tema+']')
        await p.mouse.move(10,10)
        await conferir(tema)
        assert(await p.evaluate(()=>window.rotulosMedidos.length>5),'Não foram lidos rótulos do mapa')
        await p.click('#filtros')
        await conferir(tema+' filtros')
        await p.click('#fechar')
        await p.click('#mais')
        await p.click('#mais')
        await p.waitForTimeout(300)
        await conferir(tema+' zoom')
        await p.click('#inicio')
      }
      await p.click('#temas [data-tema=claro]')
      await procurar(p,'Sao Paulo','Estado')
      await conferir('painel')
      await p.click('#detalhes .primario')
      await conferir('editor')
      const falhas=Object.entries(medidas).filter(([,m])=>m.falhas.length)
      assert.deepEqual(falhas,[])
      return medidas
    }finally{await ctx.close()}
  })
}
module.exports.observarTexto=observarTexto
