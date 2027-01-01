// Teste da fase 5. Executar na raiz com node testes/fatia.cjs.
const {chromium}=require('playwright')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const html='dist/index.html'
const hash=()=>createHash('sha256').update(fs.readFileSync(html)).digest('hex')
const prova={sha256:hash(),bytes:fs.statSync(html).size,erros:[],rede:[]}
async function teste(){
  const browser=await chromium.launch({channel:'msedge'})
  try{
    prova.edge=browser.version()
    const ctx=await browser.newContext({offline:true,viewport:{width:1366,height:768}})
    const p=await ctx.newPage()
    p.setDefaultTimeout(4000)
    p.on('pageerror',e=>prova.erros.push(e.message))
    p.on('console',m=>{if(m.type()==='error')prova.erros.push(m.text())})
    p.on('request',r=>{if(/^https?:/.test(r.url()))prova.rede.push(r.url())})
    const botao=nome=>p.locator('#dialogo').getByRole('button',{name:nome,exact:true})
    const pronto=()=>p.waitForSelector('body[data-pronto="sim"]')
    await p.goto(pathToFileURL(html).href)
    await pronto()
    prova.offline=await p.evaluate(()=>!navigator.onLine&&location.protocol==='file:')
    assert(prova.offline)
    for(const k of ['estados','capitais']){
      assert.equal(await p.getAttribute('[data-k="'+k+'"] .olho','aria-pressed'),'true')
      const tela=()=>p.locator('#mapa').screenshot()
      const antes=await tela()
      await p.click('[data-k="'+k+'"] .olho')
      assert(!antes.equals(await tela()),'Camada sem efeito na tela '+k)
      await p.click('[data-k="'+k+'"] .olho')
      prova[k]='ligar e desligar alterou o desenho'
    }
    for(const [q,tipo,nome] of [['brasilia','Capital','Brasília'],['Sao Paulo','Estado','São Paulo']]){
      await p.fill('#busca',q)
      await p.locator('.resultado').filter({hasText:tipo}).first().click()
      assert.equal(await p.innerText('#detalhes h2'),nome)
      assert.equal(await p.innerText('#detalhes small').then(x=>x.toLowerCase()),tipo.toLowerCase())
      prova[q]=await p.innerText('#detalhes')
    }
    await p.click('#detalhes .primario')
    await p.fill('input[name=cor]','#ff00ff')
    await botao('Aplicar').click()
    await p.click('#detalhes .fechar')
    const cor=()=>p.waitForFunction(()=>{
      const c=document.getElementById('mapa'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      let n=0
      for(let i=0;i<d.length;i+=4)if(d[i]===255&&!d[i+1]&&d[i+2]===255)n++
      return n>1000&&n
    }).then(h=>h.jsonValue())
    prova.pixelsPintados=await cor()
    await p.click('#salvar')
    await p.fill('input[name=nome]','Meu teste')
    await botao('Salvar mapa').click()
    await p.reload()
    await pronto()
    await p.click('#abrir')
    await botao('Meu teste').click()
    prova.pixelsReaberto=await cor()
    await p.click('#exportar')
    const [download]=await Promise.all([p.waitForEvent('download'),botao('Imagem PNG').click()])
    await download.saveAs('testes/tmp/fatia.png')
    const png=fs.readFileSync('testes/tmp/fatia.png')
    assert.equal(png.subarray(1,4).toString(),'PNG')
    prova.png={bytes:png.length,largura:png.readUInt32BE(16),altura:png.readUInt32BE(20)}
    assert(png.length>10000)
    assert.deepEqual(prova.erros.concat(prova.rede),[])
    assert.equal(prova.sha256,hash())
    prova.resultado='PASSOU'
  }finally{await browser.close()}
}
teste().catch(e=>{process.exitCode=1;prova.resultado='FALHOU';prova.falha=e.stack})
  .finally(()=>{console.log(prova);fs.writeFileSync('testes/fatia.json',JSON.stringify(prova,null,2)+'\n')})
