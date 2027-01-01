const {chromium}=require('playwright')
const {readFileSync,writeFileSync,mkdirSync,existsSync}=require('node:fs')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
  mkdirSync('testes/tmp',{recursive:true})
  const preview=process.argv.includes('--parcial')
  if(preview){
    const local=f=>readFileSync('src/'+f,'utf8')
    const html='<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+local('estilos/style.css')+'</style><body data-tema="claro">'+local('estilos/layout.html')+'<script type="application/json" id="dados">'+readFileSync('dados/atlas.json','utf8').replaceAll('<','\\u003c')+'</script><script>(()=>{"use strict";\n'+['base.js','mapa/mapa.js','personalizacao/editor.js','app.js'].filter(f=>existsSync('src/'+f)).map(local).join('\n;\n')+'\n})();</script>'
    writeFileSync('testes/tmp/parcial.html',html)
  }
  const browser=await chromium.launch({channel:'msedge'})
  try{
    const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,locale:'pt-BR'})
    page.on('pageerror',e=>console.error('Erro',e))
    page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
    page.setDefaultTimeout(5000)
    await page.goto(pathToFileURL(resolve(preview?'testes/tmp/parcial.html':'dist/index.html')).href)
    await page.waitForSelector('body[data-pronto]')
    async function foto(id){
      await page.waitForTimeout(360)
      await page.screenshot({path:'testes/tmp/'+id+'.png'})
      console.log(id,await page.evaluate(()=>Array.from(document.querySelectorAll('button,aside,main,div')).filter(x=>x.clientWidth&&x.clientHeight&&(x.scrollWidth>x.clientWidth+2||x.scrollHeight>x.clientHeight+2)).map(x=>x.id||x.className).slice(0,18)))
    }
    await foto('desktop')
    await page.fill('#busca','Amazonas')
    await page.keyboard.press('Enter')
    await foto('detalhes')
    await page.locator('#inicio').click()
    await page.locator('[data-tema="escuro"]').click()
    await foto('escuro')
    await page.locator('[data-tema="claro"]').click()
    await page.setViewportSize({width:390,height:844})
    await foto('celular')
    await page.locator('#menu').click()
    await foto('cel-menu')
    await page.locator('#menu').click()
    await page.fill('#busca','Boa Esperança do Norte')
    await page.keyboard.press('Enter')
    await foto('cel-info')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
