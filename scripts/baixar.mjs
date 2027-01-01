// Execute a partir da raiz. As respostas são guardadas sem modificação.
import {existsSync, mkdirSync, renameSync, statSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const root = 'dados/bruto/'
mkdirSync(root, {recursive:true})
const ibge='https://servicodados.ibge.gov.br/api/'
const malha=tipo=>ibge+'v3/malhas/paises/BR?formato=application/vnd.geo+json&intrarregiao='+tipo+'&qualidade=minima'
const pop=n=>ibge+'v3/agregados/4709/periodos/2022/variaveis/93?localidades=N'+n+'[all]'
const fontes={
'uf.json':malha('UF'),
'estados.json':ibge+'v1/localidades/estados',
'nomes.json':ibge+'v1/localidades/municipios?view=nivelado',
'cidades.csv':'https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/csv/municipios.csv',
'licenca.txt':'https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/LICENSE',
'popUF.json':pop(3),'popMun.json':pop(6),
'mun.json':malha('municipio'),
'bho.zip':'https://metadados.snirh.gov.br/geonetwork/srv/api/records/7bb15389-1016-4d5b-9480-5f1acdadd0f5/attachments/geoft_bho_rio.zip',
'paises.json':'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson',
'snv.zip':'https://servicos.dnit.gov.br/dnitcloud/index.php/s/oTpPRmYs5AAdiNr/download?path=%2FSNV%20Bases%20Geom%C3%A9tricas%20%282013-Atual%29%20%28SHP%29&files=202607A.zip',
}
const opts=process.argv.slice(2)
function baixar(nome,url){
  if(opts.length && !opts.includes(nome) && !opts.includes('tudo') && !(opts.includes('areas') && nome.startsWith('area-')))return
  const arq=root+nome
  if(existsSync(arq)&&!opts.includes('tudo'))return
  console.log(nome)
  try{
    execFileSync('curl.exe',['-fgsSL','-A','GeoAtlasOffline/1.0','--retry','1','--connect-timeout','15','--max-time','160',url,'-o',arq+'.part'],{stdio:'inherit'})
    if(nome.endsWith('.json')){
      let data=JSON.parse(readFileSync(arq+'.part','utf8'))
      if(data.error)throw Error(JSON.stringify(data.error))
    }
    renameSync(arq+'.part',arq)
    console.log(statSync(arq).size,'bytes')
  }catch(e){ console.error(nome,e.message);process.exitCode=1 }
}
for(let item of Object.entries(fontes))baixar(...item)
if(existsSync(root+'estados.json'))for(const {id} of JSON.parse(readFileSync(root+'estados.json')))baixar('area-'+id+'.json',ibge+'v3/malhas/estados/'+id+'/metadados')
for(const [zip,base] of [['bho.zip','geoft_bho_rio'],['snv.zip','SNV_202607A']]){
  if(opts.length && !opts.includes('tudo') && !opts.includes(zip))continue
  const nomes=['shp','dbf','prj','cpg'].map(ext=>base+'.'+ext)
  if(!existsSync(root+zip))continue
  if(nomes.every(nome=>existsSync(root+nome)&&statSync(root+nome).mtimeMs>=statSync(root+zip).mtimeMs) && !opts.includes('tudo'))continue
  execFileSync('tar.exe',['-xmf',root+zip,'-C',root,...nomes],{stdio:'inherit'})
  console.log('Extraídos',...nomes)
}
