// Leitor de polilinhas 2D dos dois arquivos oficiais usados no projeto.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export function* linhas(base) {
  const ler = ext => readFileSync('dados/bruto/'+base+'.'+ext)
  assert.match(ler('cpg').toString(),/UTF-?8/i)
  assert.match(ler('prj').toString(),/^GEOGCS/)
  const dbf=ler('dbf'), shp=ler('shp')
  assert.equal(shp.readInt32BE(0),9994)
  const forma=shp.readInt32LE(32)
  assert([3,13,23].includes(forma),'Apenas polilinhas são aceitas')
  const campos=[]
  const tamanho=dbf.readUInt16LE(10), inicio=dbf.readUInt16LE(8)
  assert(inicio>=65&&inicio<=dbf.length&&(inicio-33)%32===0&&dbf[inicio-1]===13,'Cabeçalho DBF inválido ou truncado')
  assert(tamanho>1&&inicio+tamanho*dbf.readUInt32LE(4)<=dbf.length,'Registros DBF incompletos')
  for (let i=32; i<inicio-1; i+=32){
    campos.push([dbf.toString('ascii',i,i+11).split('\0')[0],dbf[i+16]])
  }
  assert.equal(1+campos.reduce((s,[,n])=>s+n,0),tamanho,'Tamanho de registro DBF inesperado')
  let p=100
  for(let n=0; n<dbf.readUInt32LE(4); n++){
    assert.equal(shp.readInt32BE(p),n+1)
    const fim=p+8+2*shp.readInt32BE(p+4)
    const pos=p+8
    p=fim
    let b=inicio+tamanho*n
    if(dbf[b++]===42)continue
    const props={}
    for(const [k,len] of campos){
      props[k]=dbf.toString('utf8',b,b+len).trim()
      b+=len
    }
    const tipo=shp.readInt32LE(pos)
    if(!tipo){yield {props,caixa:null,partes:()=>[]}; continue}
    assert.equal(tipo,forma)
    const caixa=[4,12,20,28].map(i=>shp.readDoubleLE(pos+i))
    const partes=()=>{
      const l=shp.readInt32LE(pos+36), q=shp.readInt32LE(pos+40)
      const indices=Array.from({length:l},(_,i)=>shp.readInt32LE(pos+44+4*i))
      indices.push(q)
      const saida=[]
      const xy=pos+44+4*l
      assert(xy+16*q<=fim)
      for(let i=0; i<l; i++){
        const parte=[]
        for(let j=indices[i];j<indices[i+1];j++){
          parte.push([shp.readDoubleLE(xy+16*j),shp.readDoubleLE(xy+16*j+8)])
        }
        saida.push(parte)
      }
      return saida
    }
    yield {props,caixa,partes}
  }
  assert.equal(p,shp.length)
}
