// Inventário das respostas efetivamente usadas para regenerar o atlas.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const dir='dados/bruto/'
const uf=JSON.parse(readFileSync(dir+'estados.json'))
const nomes=['estados.json','uf.json','nomes.json','mun.json','popMun.json','popUF.json','cidades.csv','licenca.txt','paises.json','bho.zip','snv.zip',...uf.map(x=>'area-'+x.id+'.json')]
const inventario=nomes.sort().map(nome=>{
  const b=readFileSync(dir+nome)
  return {nome,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}
})
const caminho='dados/manifesto.json'
const resultado=JSON.stringify(inventario,null,2)+'\n'
if(process.argv.includes('--registrar'))writeFileSync(caminho,resultado)
else if (resultado!==readFileSync(caminho,'utf8').replaceAll('\r\n','\n'))throw Error('Os arquivos consultados mudaram. Revise as diferenças antes de registrar a atualização.')
console.log(inventario.length,'fontes conferidas,',inventario.reduce((s,x)=>s+x.bytes,0),'bytes')
