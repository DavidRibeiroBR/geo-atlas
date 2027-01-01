// node testes/bateria.cjs [F1 Q1 ...] — sem argumentos executa a bateria inteira.
const {chromium}=require('playwright')
const {readFileSync,mkdirSync,writeFileSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const html=resolve(__dirname,'../dist/index.html')
const hash=b=>createHash('sha256').update(b).digest('hex')
const bytes=readFileSync(html)
const id=hash(bytes)
const pasta=resolve(__dirname,'tmp',id.slice(0,12))
mkdirSync(pasta,{recursive:true})
const dados={sha256:id,bytes:bytes.length,data:new Date().toISOString(),navegadores:{},casos:[],erros:[],rede:[],alertas:[]}
const criterios='F1 F2 F3 F4 F5 F6 F7 Q1 Q2 Q3 Q4'.split(' ')
const filtro=process.argv.slice(2)
const ativo=c=>!filtro.length||filtro.includes(c)
const url=pathToFileURL(html).href
async function caso(c,t,f){
  if(!ativo(c))return
  const item={criterio:c,teste:t}
  dados.casos.push(item)
  try{item.prova=await f();item.resultado='PASSOU'}
  catch(e){item.resultado='FALHOU';item.falha=e.stack}
  console.log(c,item.resultado,t,item.falha||'')
}
async function contexto(browser,largura=1366,altura=768){
  const ctx=await browser.newContext({offline:true,hasTouch:true,viewport:{width:largura,height:altura},locale:'pt-BR'})
  ctx.setDefaultTimeout(6500)
  ctx.on('request',r=>{
    const destino=r.url()
    // O Edge abre o próprio gerenciador ao baixar um arquivo. Guarde os
    // contadores locais em separado, sem expor o caminho temporário do ícone.
    const interno=destino.match(/^edge:\/\/(downloads-hub|fileicon|resources)\//)
    if(interno){
      const contagem=dados.internosEdge??={}
      contagem[interno[1]]=(contagem[interno[1]]||0)+1
    }else if(!/^(blob:|data:)/.test(destino)&&destino!==url)dados.rede.push(destino)
  })
  ctx.on('page',p=>{
    p.on('pageerror',e=>dados.erros.push(e.message))
    p.on('console',m=>{if(m.type()==='error')dados.erros.push(m.text())})
    p.on('dialog',d=>{dados.alertas.push(d.message());d.dismiss()})
  })
  return ctx
}
async function abrir(ctx){
  const p=await ctx.newPage()
  p.inicio=performance.now()
  await p.goto(url,{timeout:20000})
  await p.waitForSelector('body[data-pronto="sim"]',{timeout:20000})
  await p.waitForFunction(()=>document.querySelector('#regua').style.width&&document.querySelector('#distancia').textContent,null,{timeout:20000})
  assert(await p.evaluate(()=>location.protocol==='file:'&&!navigator.onLine))
  return p
}
async function executar(){
  for(const [nome,op] of [['Edge',{channel:'msedge'}],['Chrome',{executablePath:process.env.GEO_CHROME||resolve(__dirname,'../.vendor/chrome-win64/chrome.exe')}]]){
    if(nome==='Chrome'&&!ativo('F1')&&!ativo('Q1'))continue
    const b=await chromium.launch(op)
    dados.navegadores[nome]=b.version()
    try{
      if(ativo('F1')||ativo('Q1')){
        const ctx=await contexto(b)
        try{
        const p=await abrir(ctx)
        const escala=await p.innerText('#distancia')
        const regua=await p.locator('#regua').evaluate(e=>e.style.width)
        await p.click('#mais',{timeout:20000})
        await p.waitForFunction(inicial=>document.querySelector('#regua').style.width!==inicial,regua)
        const ms=Math.round(performance.now()-p.inicio)
        console.log(nome,ms+' ms desde o início da navegação local')
        await caso('F1',nome+' offline por file://',()=>{assert(escala);assert.deepEqual([...dados.rede,...dados.erros],[]);return {escala,ms}})
        await caso('Q1',nome+' até resposta do zoom',()=>{assert(ms<=3000,ms+' ms');assert(bytes.length<=20000000);return {ms,bytes:bytes.length}})
        }catch(e){
          await caso('F1',nome+' abertura e resposta offline',()=>{throw e})
          await caso('Q1',nome+' tempo de abertura e resposta',()=>{throw e})
        }finally{await ctx.close()}
      }
      if(nome==='Edge'){
        if(criterios.some(c=>ativo(c)&&/^Q[2-4]$/.test(c)))await require('./qualidade.cjs')({b,dados,caso,contexto,abrir,ativo,pasta,hash})
        if(criterios.some(c=>ativo(c)&&/^F[2-7]$/.test(c)))await require('./funcoes.cjs')({b,dados,caso,contexto,abrir,ativo,pasta,hash})
      }
    }finally{await b.close()}
  }
  await caso('F1','Sessão inteira sem erros nem rede',()=>{assert.deepEqual([...dados.erros,...dados.rede],[]);return true})
}
executar().catch(e=>{dados.fatal=e.stack;console.error(e)}).finally(()=>{
  dados.mesmaVersao=hash(readFileSync(html))===id
  dados.resultados={}
  for(const c of criterios.filter(ativo)){
    const testes=dados.casos.filter(i=>i.criterio===c)
    dados.resultados[c]=testes.some(i=>i.resultado!=='PASSOU')?'FALHOU':
      !testes.length||dados.fatal||!dados.mesmaVersao?'NÃO TESTADO':'PASSOU'
  }
  if(dados.fatal||!dados.mesmaVersao||Object.values(dados.resultados).some(x=>x!=='PASSOU'))process.exitCode=1
  const arquivo=resolve(filtro.length?pasta:__dirname,'bateria-'+id.slice(0,12)+(filtro.length?'-'+filtro.join('-'):'')+'.json')
  writeFileSync(arquivo,JSON.stringify(dados,null,2)+'\n')
  console.log(arquivo,dados.resultados)
})
