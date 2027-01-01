// Processa as respostas públicas em dados/bruto. Sem rede ou pacotes adicionais.
import {readFileSync, writeFileSync, statSync} from 'node:fs'
import assert from 'node:assert/strict'
import {linhas} from './linhas.mjs'

const arquivo=nome=>'dados/bruto/'+nome
const leitura=nome=>readFileSync(arquivo(nome),'utf8').replace(/^\uFEFF/,'')
const json=nome=>JSON.parse(leitura(nome+'.json'))
const data=nome=>statSync(arquivo(nome)).mtime.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})
const num=(valor,casas=1)=>valor.toLocaleString('pt-BR',{minimumFractionDigits:casas,maximumFractionDigits:casas})
const arred=(v,n=1)=>+v.toFixed(n)
const key=p=>p.join(',')
const idUnico=reg=>assert.equal(new Set(reg.map(x=>x.id)).size,reg.length)
const textoLivre='Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º).'
const pop=nome=>new Map(json(nome)[0].resultados[0].series.map(e=>[e.localidade.id,+e.serie['2022']]))
const malha=nome=>new Map(json(nome).features.map(f=>[f.properties.codarea,f.geometry]))
const distancia=([x,y],[a,b])=>{
  const rad=Math.PI/180
  const h=Math.sin((b-y)*rad/2)**2+Math.cos(y*rad)*Math.cos(b*rad)*Math.sin((a-x)*rad/2)**2
  return 12742.0176*Math.asin(Math.sqrt(h))
}
function projecao([x,y],[a,b],[c,d]){
  const u=c-a,v=d-b
  const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)))
  return [a+t*u,b+t*v]
}
const poligonos=g=>g.type==='Polygon'?[g.coordinates]:g.coordinates
function dentro([x,y],g){
  return poligonos(g).some(aneis=>{
    let interno=false
    for(const r of aneis)for(let i=1;i<r.length;i++){
      const [a,b]=r[i-1],[c,d]=r[i]
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)interno=!interno
    }
    return interno
  })
}
function distanciaBorda(pt,g){
  let min=Infinity
  for(const r of poligonos(g).flat())for(let i=1;i<r.length;i++)min=Math.min(min,distancia(pt,projecao(pt,r[i-1],r[i])))
  return min
}
// Âncoras internas do protótipo para siglas, independentes das capitais.
const rotulos={
  11:[-62.8,-10.9],12:[-70,-8.95],13:[-64,-4],14:[-61,2],15:[-53,-4.1],16:[-51.8,1.5],
  17:[-48.5,-10.3],21:[-45.5,-5],22:[-42.7,-7.1],23:[-39.4,-5.2],24:[-36.5,-5.7],
  25:[-36.8,-7.15],26:[-38.3,-8.35],27:[-36.4,-9.55],28:[-37.4,-10.65],29:[-41.5,-12.8],
  31:[-44,-18.8],32:[-40.6,-19.6],33:[-42.5,-22.35],35:[-48.8,-22.1],41:[-51.5,-24.8],
  42:[-50.3,-27.4],43:[-53.6,-29.8],50:[-54.8,-20.5],51:[-55.9,-13],52:[-50.4,-15.8],53:[-47.9,-15.8]
}
const popUF=pop('popUF'), popMun=pop('popMun'), mapaUF=malha('uf'), mapaMun=malha('mun')
const csv=leitura('cidades.csv').trim().split(/\r?\n/).slice(1)
const sedes=new Map(csv.map(l=>{
  const campos=l.split(',')
  assert.equal(campos.length,9,'CSV de coordenadas em formato inesperado')
  const [id,,y,x,flag,uf]=campos
  assert.equal(id.slice(0,2),uf)
  return [id,{lat:+y,lon:+x,capital:flag==='1'}]
}))
const municipios=json('nomes').map(m=>{
  const id=String(m['municipio-id'])
  const registro={id,nome:m['municipio-nome'],uf:m['UF-sigla'],...sedes.get(id),pop:popMun.get(id)??null,geometry:mapaMun.get(id)??null}
  assert(Number.isFinite(registro.lat)&&Number.isFinite(registro.lon),id)
  if(id==='5101837'&&registro.pop===null)registro.nota='Município novo, sem dado no Censo 2022. A malha consultada ainda não inclui seu contorno.'
  else assert(registro.pop>0&&registro.geometry,id)
  return registro
})
idUnico(municipios)
assert.equal(municipios.length,5571)
const capitais=municipios.filter(m=>m.capital)
assert.equal(capitais.length,27)
const estados=json('estados').map(e=>{
  const id=String(e.id), sigla=e.sigla, [lon,lat]=rotulos[id]
  const capital=capitais.find(m=>m.uf===sigla).nome
  const area=+json('area-'+id)[0].area.dimensao
  const registro={id,nome:e.nome,sigla,regiao:e.regiao.nome,capital,area,pop:popUF.get(id),lon,lat,geometry:mapaUF.get(id)}
  assert(area>0&&registro.pop>0&&registro.geometry)
  return registro
})
idUnico(estados)
assert.equal(estados.length,27)
const fora=[]
for(const m of municipios){
  const p=[m.lon,m.lat], uf=estados.find(e=>e.sigla===m.uf)
  if(dentro(p,uf.geometry))continue
  assert(!m.capital,'Capital fora de sua UF: '+m.nome)
  const distancia=distanciaBorda(p,uf.geometry)
  const explicacao=m.id==='2605459'?'O arquipélago não aparece no contorno estadual simplificado.':
    'A sede fica '+num(distancia,2)+' km além do limite desenhado na escala simplificada do IBGE.'
  m.nota=explicacao+' Coordenada original preservada.'
  fora.push('|'+[m.id,m.nome,m.uf,num(distancia,2),m.id==='2605459'?'Arquipélago':dentro(p,m.geometry)?'Dentro da malha municipal, fora da estadual':'Ponto próximo da borda generalizada'].join('|')+'|')
}
const paises=json('paises').features.filter(e=>['VEN','URY','SUR','PER','PRY','GUY','FRA','ECU','COL','CHL','BOL','ARG'].includes(e.properties.ADM0_A3)).map(({properties:p,geometry})=>{
  if(p.ADM0_A3==='FRA'){
    const pol=poligonos(geometry).filter(r=>r[0][0][0]<-50&&r[0][0][0]>-56&&r[0][0][1]<6&&r[0][0][1]>1)
    assert.equal(pol.length,1)
    return {id:'GUF',nome:'Guiana Francesa',geometry:{type:'Polygon',coordinates:pol[0]}}
  }
  return {id:p.ADM0_A3,nome:p.NAME_PT,geometry}
})
assert.equal(paises.length,12)

// Douglas–Peucker, tolerância em graus. Preserva as pontas de cada trecho.
function simplificar(linha,tol){
  const n=linha.length, manter=new Uint8Array(n)
  manter[0]=manter[n-1]=1
  const pilha=[0,n-1]
  while(pilha.length){
    const fim=pilha.pop(), inicio=pilha.pop()
    const [a,b]=linha[inicio],u=linha[fim][0]-a,v=linha[fim][1]-b,len=u*u+v*v||1
    let max=tol*tol, indice=0
    for(let i=inicio+1;i<fim;i++){
      const x=linha[i][0]-a,y=linha[i][1]-b
      const t=Math.max(0,Math.min(1,(x*u+y*v)/len))
      const d=(x-u*t)**2+(y-v*t)**2
      if(d>max){indice=i;max=d}
    }
    if(indice){manter[indice]=1;pilha.push(inicio,indice,indice,fim)}
  }
  return linha.filter((p,i)=>manter[i]).map(([x,y])=>[arred(x,5),arred(y,5)])
}
const multilinha=coordinates=>({type:'MultiLineString',coordinates})
// Seleção espacial e nominal por IDRIO. Evita juntar homônimos de bacias distintas.
const cursos=[
  ['Amazonas','AM PA AP',46619],['Solimões','AM',52202],['Negro','AM RR',50455],
  ['Madeira','RO AM',49913],['Tapajós','AM PA',52589],['Xingu','MT PA',53228],
  ['Tocantins','GO TO MA PA',52760],['Araguaia','GO MT TO PA',46747],
  ['São Francisco','MG BA PE AL SE',52336],['Parnaíba','MA PI',50855],
  ['Paraná','SP MS PR',50765],['Paranaíba','MG GO MS',50760],['Grande','MG SP',48910],
  ['Tietê','SP',52710,52709,52711],['Paranapanema','SP PR',50756],
  ['Iguaçu','PR SC',49107],['Uruguai','SC RS',52997],['Paraguai','MT MS',50738],
  ['Doce','MG ES',48516],['Jequitinhonha','MG BA',49609],['Paraíba do Sul','SP RJ MG',50791],
  ['Purus','AC AM',51639],['Juruá','AC AM',49704],['Japurá','AM',49540],['Içá','AM',49387],
  ['Jari','AP PA',49556],['Trombetas','PA',52816],['Branco','RR AM',47323],
  ['Guaporé','MT RO',48984],['Juruena','MT AM',49697],['Ivaí','PR',49382],
  ['Cuiabá','MT',48365],['Pelotas','RS SC',51090],['Jacuí','RS',49487],['Acre','AC AM',46514],
  ['Tibagi','PR',52705],['Paraguaçu','BA',50744],['das Velhas','MG',53061],['Mearim','MA',50189],
  ['Mucuri','MG BA',50368],['Jaguaribe','CE',49504],['Paraíba','PB',50789],
  ['Itapecuru','MA',49302],['Miranda','MS',50251],['Araguari','AP',46749]
]
const escolhidos=new Set(cursos.flatMap(c=>c.slice(2)))
const trechosHidricos=new Map()
for(const e of linhas('geoft_bho_rio'))if(escolhidos.has(+e.props.IDRIO))trechosHidricos.set(+e.props.IDRIO,e)
const rios=cursos.map(([nome,ufs,...ids])=>{
  const partes=ids.map(id=>trechosHidricos.get(id))
  for(const e of partes)assert.equal(e.props.NORIOCOMP.replace('Rio Tiete','Rio Tietê'),'Rio '+nome)
  const km=arred(partes.reduce((v,e)=>v+Number(e.props.NUCOMPRIO),0))
  const geometry=multilinha(partes.flatMap(e=>e.partes()).map(l=>simplificar(l,.00055)))
  return {id:String(ids[0]),nome:'Rio '+nome,ufs:ufs.split(' '),km,geometry}
})
idUnico(rios)

// Eixo principal por código SNV, sem acessos, contornos ou pistas contadas em separado.
const obrigatorias='040 050 060 101 116 135 153 163 174 230 262 277 316 319 364 381'.split(' ')
const eixos=Array.from(linhas('SNV_202607A')).filter(t=>t.props.sg_tipo_tr==='B')
assert.equal(new Set(eixos.map(t=>t.props.vl_codigo)).size,eixos.length)
const resumoBR=[]
const rodovias=Object.entries(Object.groupBy(eixos,t=>t.props.vl_br)).sort(([a],[b])=>a.localeCompare(b)).map(([numero,itens])=>{
  const id='BR-'+numero,partes=[],situacoes=[],ufs=new Set(),pontas=new Map()
  let total=0,kmGeo=0,pla=0,trv=0,maior=0,exemplo=''
  for(const {props:p,partes:ler} of itens){
    assert.equal(p.versao_snv,'202607A')
    ufs.add(p.sg_uf)
    const extensao=Number(p.vl_extensa)
    total+=extensao
    if(p.ds_sup_fed==='PLA')pla+=extensao
    if(p.ds_sup_fed==='TRV')trv+=extensao
    let comp=0
    for(const raw of ler()){
      const l=simplificar(raw,.00065)
      for(let i=1;i<l.length;i++)comp+=distancia(l[i-1],l[i])
      for(const pt of [l[0],l.at(-1)])pontas.set(key(pt),(pontas.get(key(pt))||0)+1)
      partes.push(l)
      situacoes.push(p.ds_sup_fed)
    }
    kmGeo+=comp
    if(Math.abs(comp-extensao)>maior){
      maior=Math.abs(comp-extensao)
      exemplo=p.vl_codigo+' ('+p.ds_sup_fed+'), '+num(extensao)+' km no SNV e '+num(comp)+' km desenhados.'
    }
  }
  const soltas=Array.from(pontas.values()).filter(x=>x===1).length
  const desvio=100*(kmGeo/total-1)
  const nota=['Eixo principal do SNV.']
  if(pla>0)nota.push('Inclui '+num(pla)+' km classificados como planejados.')
  if(trv>0)nota.push('Inclui '+num(trv)+' km de travessias.')
  if(Math.abs(desvio)>10)nota.push('A extensão oficial difere da geometria. Maior contribuição de '+exemplo)
  assert.equal(soltas,2,id)
  resumoBR.push({id,numero,desvio,exemplo,total,kmGeo,pla,trv,soltas})
  return {id,nome:id,numero,ufs:[...ufs],km:arred(total),nota:nota.join(' '),situacoes,geometry:multilinha(partes)}
})
for(const n of obrigatorias)assert(rodovias.some(r=>r.numero===n))
const ibge='IBGE · Malhas simplificadas e Localidades, Censo 2022 (tabela 4709). Consultado em '+data('uf.json')+'. '+textoLivre
const cidade=ibge+' Sedes municipais de Kelvin S. do Prado, licença MIT, consulta em '+data('cidades.csv')+'.'
const fontes={
  estados:ibge, regioes:ibge, municipios:cidade, capitais:cidade,
  rios:'ANA · BHO 2013 v1.3, edição histórica de 22/07/2014, consultada em '+data('bho.zip')+'. '+textoLivre+' A extensão é a do curso cadastrado, inclusive fora do Brasil.',
  rodovias:'DNIT · Sistema Nacional de Viação 202607A, julho de 2026, consultado em '+data('snv.zip')+'. '+textoLivre+' Eixos principais, incluindo trechos planejados e travessias. Não indica condições de tráfego.',
  paises:'Natural Earth · Países 1:50 milhões, consulta em '+data('paises.json')+'. Domínio público.'
}
const D={estados,municipios,rios,rodovias,paises,fontes,licenca:leitura('licenca.txt')}
for(const [k,v] of Object.entries(D))console.log(k,v.length??Object.keys(v).length,Buffer.byteLength(JSON.stringify(v)),'bytes')
const atlas=JSON.stringify(D)
assert(Buffer.byteLength(atlas)<15000000,'A base excede 15 MB')
console.log(Buffer.byteLength(atlas),'bytes. Capitais dentro da UF:',capitais.length,'Outras sedes fora:',fora.length)

// Número de componentes por ligação das pontas. A ordem dos registros no SHP
// não é o percurso, pois alguns eixos passam de uma UF para outra e retornam.
function componentes(partes){
  const adj=new Map()
  function ligar(a,b){
    if(!adj.has(a))adj.set(a,[])
    adj.get(a).push(b)
  }
  for(const l of partes){
    const a=key(l[0]),b=key(l.at(-1))
    ligar(a,b);ligar(b,a)
  }
  const vistos=new Set()
  let n=0
  for(const k of adj.keys())if(!vistos.has(k)){
    n++
    const pilha=[k]
    while(pilha.length){
      const v=pilha.pop()
      if(vistos.has(v))continue
      vistos.add(v)
      pilha.push(...adj.get(v))
    }
  }
  return n
}
const tabelaBR=resumoBR.map((r,i)=>{
  const n=componentes(rodovias[i].geometry.coordinates)
  assert.equal(n,1,r.id)
  return '|'+[r.id,num(r.total),num(r.kmGeo),num(arred(r.desvio,2)||0,2)+'%',num(r.pla),num(r.trv),n].join('|')+'|'
})
const caixas=estados.map(e=>{
  const pontos=poligonos(e.geometry).flat(2),xs=pontos.map(p=>p[0]),ys=pontos.map(p=>p[1])
  return {e,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}
})
const tabelaRios=rios.map((r,i)=>{
  const vertices=r.geometry.coordinates.flat(), contagem=new Map()
  for(const {e,x0,x1,y0,y1} of caixas){
    let n=0
    for(const p of vertices)if(p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1&&dentro(p,e.geometry))n++
    if(n)contagem.set(e.sigla,n)
    if(n>1)assert(r.ufs.includes(e.sigla),'Revisar divisa de '+r.nome+' com '+e.sigla)
  }
  for(const uf of r.ufs)assert(contagem.has(uf),'Sem vértices em '+uf+' para '+r.nome)
  const somas=Array.from(contagem,([uf,n])=>uf+' '+n).join(', ')
  return '|'+[r.nome,cursos[i].slice(2).join(', '),r.ufs.join(', '),num(r.km),r.geometry.coordinates.length,somas].join('|')+'|'
})
const relatorio=[
  '# Conferência de preparação dos dados',
  '',
  'Reproduza da raiz do projeto com `node scripts/baixar.mjs` e, em seguida, `node scripts/dados.mjs`. O primeiro comando reaproveita o cache. Para renovar os arquivos públicos antes de gerar a base, use `node scripts/baixar.mjs tudo`. A edição do SNV está fixada no endereço e nos nomes de arquivo. A edição da BHO também está fixada. O pacote `dados/atlas.json` tem '+num(Buffer.byteLength(atlas),0)+' bytes.',
  '',
  '## D1 e D2 · Estados e capitais',
  '',
  'O código de cada UF liga área, contorno, nome, sigla, região e população. São '+estados.length+' UFs, '+num(estados.reduce((s,e)=>s+e.area,0),3)+' km² e '+num(estados.reduce((s,e)=>s+e.pop,0),0)+' habitantes pelo Censo 2022. As '+capitais.length+' capitais passaram no teste de cruzamentos do ponto de sede com os anéis da própria UF, incluindo ilhas. Os rótulos de UF têm âncoras gráficas próprias.',
  '',
  '## D3 · Localidades e exceções',
  '',
  'Há '+num(municipios.length,0)+' identificadores, nomes e pontos de sede, '+num(mapaMun.size,0)+' contornos municipais e '+num(popMun.size,0)+' populações. O cadastro inclui Brasília e Fernando de Noronha. Boa Esperança do Norte (MT, 5101837) ficou com coordenadas e sem contorno ou número censitário. A busca da aplicação será testada separadamente.',
  '',
  'Preservamos as coordenadas da lista de sedes e a UF do cadastro do IBGE. Os contornos em qualidade mínima arredondam divisas e a costa, em escalas distintas nas duas malhas. A tabela contém todas as '+fora.length+' sedes externas à malha da UF, a distância aproximada em km até a borda mais próxima e a comparação com a malha municipal. Em Fernando de Noronha a malha estadual omite o arquipélago. Nas outras sedes externas às duas malhas, a generalização ou diferença de posição da sede pode explicar a discrepância. Só uma referência mais detalhada distinguiria as causas.',
  '',
  '|Código|Sede|UF|km|Comparação|','|---|---|---|---:|---|',...fora,
  '',
  '## D4 · Cursos de água',
  '',
  'A BHO conserva linhas multipartes, inclusive fora do Brasil. Usamos o identificador e a localização do curso para distinguir homônimos, como o Negro do Amazonas e o Grande entre Minas Gerais e São Paulo. O Tietê une três registros do mesmo rio, inclusive o trecho de ligação escrito Rio Tiete (52709). As extensões são as do atributo NUCOMPRIO. A simplificação de Douglas–Peucker usa 0,00055 grau e cinco casas decimais nas coordenadas. As linhas não servem à navegação.',
  '',
  'O filtro de UF inclui trechos de divisa. Cruzamos todos os vértices com as malhas estaduais do IBGE. O Rio Negro tem 795 ocorrências em AM e 19 em RR. A [Lei estadual 100/1995 de Roraima, art. 2º](https://al.rr.leg.br/wp-content/uploads/2019/02/Lei-Ordinaria-No.-100-de-17.10.95.pdf#page=2) descreve a divisa de Rorainópolis pela margem esquerda do Negro até a foz do Branco. Este último foi associado a AM pela foz na divisa, também registrada pelo [Serviço Geológico do Brasil](https://rigeo.sgb.gov.br/jspui/bitstream/doc/22571/1/relatorio_SAH_bacia_riobranco.pdf#page=13). O único vértice em MS de cada um dos rios Grande e Tietê, junto ao Paraná, foi tratado como contato pontual no traçado simplificado. Vértices repetidos em junções contam a cada ocorrência. A densidade varia por trecho.',
  '',
  '|Curso|IDRIO da ANA|UFs relacionadas|km|Partes|Vértices por UF|','|---|---|---|---:|---:|---|',...tabelaRios,
  '',
  '## D5 · Eixos federais',
  '',
  'Foram lidos '+num(eixos.length,0)+' códigos únicos de eixo principal B do SNV 202607A, agrupados em '+rodovias.length+' BRs. Cada trecho entra uma vez por BR mesmo se a pista for duplicada. A soma de vl_extensa fornece a extensão oficial do eixo completo. A coluna de desenho mede sobre uma esfera de raio 6.371,0088 km os vértices já simplificados a 0,00065 grau e arredondados a cinco casas. Componentes é a contagem de conjuntos ligados pelas pontas dos trechos. Os eixos têm duas pontas externas e apenas um componente cada. As linhas mantêm a divisão original, sem criar ligações artificiais.',
  '',
  'A continuidade cartográfica inclui trechos planejados (PLA) e travessias (TRV). Isso não garante passagem por estrada. Um trecho previsto como federal pode coincidir com via estadual. A tabela informa esses dois totais por BR. A lista situacoes mantém uma entrada por linha, na mesma ordem. O valor de extensão exibido é sempre o oficial. As dezesseis BRs obrigatórias aparecem primeiro.',
  '',
  '|BR|SNV km|Desenho km|Desvio|PLA km|TRV km|Componentes|','|---|---:|---:|---:|---:|---:|---:|',
  ...tabelaBR.filter((_,i)=>obrigatorias.includes(resumoBR[i].numero)),
  ...tabelaBR.filter((_,i)=>!obrigatorias.includes(resumoBR[i].numero)),
  '',
  '### Diferenças maiores que 10%',
  '',
  'A distância tabulada e a medida sobre o traçado podem divergir, sobretudo nos trechos planejados, desenhados de forma esquemática, e em estradas de leito natural (LEN). Listamos o segmento com a maior contribuição absoluta à diferença em cada eixo afetado. A causa administrativa específica não consta no arquivo.',
  '',
  ...resumoBR.filter(r=>Math.abs(r.desvio)>10).map(r=>'- '+r.id+' · '+r.exemplo),
  '',
  '## D6 e D7 · Revisão e créditos',
  '',
  'O sorteio de 20 itens e a conferência direta com os arquivos públicos pertencem à auditoria independente. Esta relação documenta a preparação e os metadados disponíveis à interface. As condições de uso e os endereços constam em [Fontes e ferramentas](../docs/ferramentas.md) e em `scripts/baixar.mjs`. A licença MIT integral segue no campo licenca.',
  '',
  ...Object.entries(fontes).map(([k,v])=>'- **'+k+'** · '+v),
  ''
]
writeFileSync('dados/atlas.json',atlas)
writeFileSync('dados/relatorio.md',relatorio.join('\n'))

