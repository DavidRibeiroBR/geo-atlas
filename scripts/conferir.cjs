// Verificação do coordenador, separada da bateria do testador.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {readFileSync,mkdirSync,writeFileSync}=require('node:fs')
const {createHash,randomInt}=require('node:crypto')
const assert=require('node:assert/strict')
const arquivo=resolve('dist/index.html'),bytes=readFileSync(arquivo)
const hash=createHash('sha256').update(bytes).digest('hex')
const pasta='docs/provas'
mkdirSync(pasta,{recursive:true})
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.GEO_CHROME||resolve('.vendor/chrome-win64/chrome.exe'),headless:true})
  const resultados={hash,versao:browser.version(),bytes:bytes.length}
  try{
    const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,locale:'pt-BR'})
    const erros=[],rede=[]
    page.on('console',m=>{if(m.type()==='error')erros.push(m.text())})
    page.on('pageerror',e=>{console.error(e);erros.push(e.message)})
    page.on('request',r=>{if(!r.url().startsWith('file:'))rede.push(r.url())})
    const t=performance.now()
    await page.goto(pathToFileURL(arquivo).href)
    page.setDefaultTimeout(4000)
    await page.waitForSelector('body[data-pronto="sim"]')
    await page.locator('#mais').click()
    resultados.respostaMs=Math.round(performance.now()-t)
    await page.locator('#inicio').click()
    await page.mouse.move(1,1)
    await page.waitForTimeout(350)
    await page.screenshot({path:pasta+'/mapa.png'})
    const pesquisa=async nome=>{
      await page.fill('#busca',nome)
      return page.locator('#resultados button').allTextContents()
    }
    const casos={
      'F3 - nomes e acentos':async()=>{
        const nomes=await pesquisa('São Paulo')
        assert(nomes.length>=2)
        for(const n of ['Sao Paulo','SAO PAULO'])assert.deepEqual(await pesquisa(n),nomes)
        return nomes.slice(0,2)
      },
      'F3 - BR':async()=>{
        const a=await pesquisa('BR-116')
        assert(a.length>0)
        assert.deepEqual(await pesquisa('br116'),a)
        return a
      },
      'D3 - exceção de censo':async()=>{
        await pesquisa('Boa Esperança do Norte')
        await page.keyboard.press('Enter')
        const info=await page.locator('#detalhes').innerText()
        assert.match(info,/sem dado no Censo 2022/i)
        return info
      },
      'D1 - busca e ficha':async()=>{
        await pesquisa('Minas Gerais')
        await page.keyboard.press('Enter')
        const info=await page.locator('#detalhes').innerText()
        assert.match(info,/Belo Horizonte/)
        assert.match(info,/20\.539\.989/)
        return info
      },
      'D7 - tela de fontes':async()=>{
        await page.locator('#fontes').click()
        const texto=await page.locator('#conteudo').innerText()
        for(const parte of ['IBGE','ANA','DNIT','Natural Earth','MIT','Kelvin','2022'])assert(texto.includes(parte))
        await page.keyboard.press('Escape')
        return texto.length+' caracteres lidos'
      },
      'D4 - busca do Tietê':async()=>{
        const a=await pesquisa('Rio Tiete')
        assert(a.some(x=>x.includes('Tietê')))
        return a
      }
    }
    const chaves=Object.keys(casos)
    const sorteio=[]
    while(chaves.length)sorteio.push(chaves.splice(randomInt(chaves.length),1)[0])
    resultados.sorteados=sorteio.slice(0,3)
    for(const nome of sorteio){
      await page.locator('#inicio').click()
      resultados[nome]=await casos[nome]()
    }
    assert.deepEqual(erros,[])
    assert.deepEqual(rede,[])
    assert.equal(await page.evaluate(()=>navigator.onLine),false)
    resultados.erros=erros
    resultados.rede=rede
    assert(resultados.respostaMs<=3000&&bytes.length<=20e6)
    console.log(resultados)
    writeFileSync(pasta+'/coordenacao.json',JSON.stringify(resultados,null,2)+'\n')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
