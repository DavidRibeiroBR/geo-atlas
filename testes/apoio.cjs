const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')

const duasTelas=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const quadro=async p=>{await duasTelas(p);return p.locator('#mapa').evaluate(c=>c.toDataURL())}
const botao=(p,name)=>p.locator('#dialogo').getByRole('button',{name,exact:true})
const camada=k=>'.camada[data-k="'+k+'"]'
const tudo=async p=>{
  const off=p.locator('.camada.desligada .olho')
  while(await off.count())await off.first().click()
  const nomes=await p.locator('.camada .nome[aria-pressed=true]').allInnerTexts()
  assert.equal(nomes.length,7)
  await duasTelas(p)
  return nomes
}
async function procurar(p,q,tipo){
  await p.fill('#busca',q)
  const l=p.locator('.resultado')
  await (tipo?l.filter({has:p.locator('small',{hasText:tipo})}):l).first().click()
  const nome=await p.innerText('#detalhes h2')
  if(tipo)assert((await p.innerText('#detalhes small')).toLowerCase().includes(tipo.toLowerCase()),tipo+' '+nome)
  return nome
}
const salvar=async(p,nome)=>{
  await p.click('#salvar')
  await p.fill('[name=nome]',nome)
  await botao(p,'Salvar mapa').click()
  await p.waitForSelector('#dialogo',{state:'hidden'})
}
const exportar=async(p,ext)=>{
  await p.click('#exportar')
  const nome={png:'Imagem PNG',svg:'Vetor SVG',json:'Projeto JSON'}[ext]
  const [d]=await Promise.all([p.waitForEvent('download',{timeout:12000}),botao(p,nome).click()])
  assert(d.suggestedFilename().endsWith('.'+ext))
  return readFileSync(await d.path())
}
const projeto=async p=>JSON.parse(await exportar(p,'json'))
const importar=async(p,ext,valor,valido=true)=>{
  if(ext==='json'){
    await p.click('#abrir')
    await botao(p,'Importar projeto JSON').click()
  }else await p.click('#importar')
  await p.setInputFiles('input[type=file]',{name:'exemplo.'+ext,mimeType:ext==='csv'?'text/csv':'application/json',
    buffer:Buffer.from(typeof valor==='string'?valor:JSON.stringify(valor))})
  await botao(p,'Importar').click()
  if(!valido){
    await p.waitForSelector('#dialogo .erro:visible')
    const aviso=await p.innerText('#dialogo .erro')
    await p.click('#fechar')
    return aviso
  }
  await p.waitForSelector('#dialogo',{state:'hidden'})
}
module.exports={duasTelas,quadro,camada,tudo,botao,procurar,salvar,exportar,projeto,importar}
