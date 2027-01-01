import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { Script } from 'node:vm'

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
const raw=read('dados/atlas.json'), D=JSON.parse(raw)
const ids=new Set(D.municipios.map(x=>x.id))
if (ids.size!==5571 || D.estados.length!==27 || D.municipios.filter(x=>x.capital).length!==27) throw Error('Cadastro incompleto')
for(const k of ['estados','municipios','rios','rodovias','regioes','capitais','paises']){
  if(!D.fontes[k] || typeof D.fontes[k]!=='string') throw Error('Metadados incompletos para '+k)
}
if (!D.licenca || !D.licenca.includes('Kelvin')) throw Error('Licença ausente')
const packed=JSON.stringify(D).replaceAll('<','\\u003c')
console.log('Dados em bytes',Buffer.byteLength(packed))
if(!process.argv.includes('--dados')){
  const js=['base','mapa/mapa','personalizacao/editor','app'].map(path=>read('src/'+path+'.js')).join('\n;\n')
  const main="(()=>{'use strict';\n"+js+"\n})();"
  new Script(main)
  if (/<\/script/i.test(main)) throw Error('Encerramento de script inesperado')
  const html=[
    '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; base-uri \'none\'; form-action \'none\'">',
    '<title>Geo Atlas · Mapa Interativo do Brasil</title>',
    '<style>',read('src/estilos/style.css'),'</style></head><body data-tema="claro">',
    read('src/estilos/layout.html'),
    '<script type="application/json" id="dados">'+packed+'</script>',
    '<script>',main,'</script></body></html>'
  ].join('\n')
  mkdirSync('dist',{recursive:true})
  if(Buffer.byteLength(html)>20e6) throw Error('HTML acima de 20 MB')
  writeFileSync('dist/index.html',html)
  console.log('dist/index.html',Buffer.byteLength(html),'bytes',createHash('sha256').update(html).digest('hex'))
}
