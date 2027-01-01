// O editor só altera o projeto depois que todos os campos da operação foram validados.
const E=(()=>{
  const prefixo='geo-atlas:v1:', limiteArquivo=8*1024*1024
  const maxItens=6000, maxVertices=100000, tamanhoTexto=16
  const objeto=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
  const numero=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max
  const texto=(x,max,vazio=false)=>typeof x==='string'&&x.length<=max&&(vazio||!!x.trim())&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/.test(x)
  const cor=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)
  function exigir(ok,mensagem='O projeto está incompleto ou contém dados inválidos.'){
    if(!ok)throw new Error(mensagem)
  }
  function chaves(x,modelo,parcial=false){
    exigir(objeto(x)&&Object.keys(x).every(k=>Object.hasOwn(modelo,k))&&
      (parcial||Object.keys(x).length===Object.keys(modelo).length))
  }
  function validarEstilo(k,s,modelo,parcial=false){
    chaves(s,parcial?{nome:1,cor:1,corAnterior:1,largura:1,tamanho:1,opacidade:1,rotulos:1,valor:1}:modelo,parcial)
    for(const [campo,v] of Object.entries(s)){
      const ok=campo==='nome'?texto(v,parcial?120:48):
        campo==='corAnterior'?cor(v)&&s.valor!==undefined:
        campo==='cor'?cor(v)||!parcial&&!modelo.cor&&v==='':
        campo==='opacidade'?numero(v,0,1):
        campo==='largura'?numero(v,.1,20):
        campo==='tamanho'?numero(v,1,64):
        campo==='valor'?['estados','municipios'].includes(k)&&Number.isFinite(v):
        typeof v==='boolean'
      exigir(ok,'Confira o campo “'+campo+'” de '+modelo.nome+'.')
    }
  }
  // Aceita as famílias de geometrias que o mapa sabe renderizar, inclusive suas
  // formas múltiplas. Só a posição horizontal é desenhada quando há altitude.
  function validarGeometria(g,limites){
    chaves(g,{type:1,coordinates:1})
    const {type,coordinates:c}=g
    const lista=(x,min=1)=>Array.isArray(x)&&x.length>=min
    function posicao(p){
      exigir(lista(p,2)&&(p.length===2||p.length===3&&Number.isFinite(p[2]))&&
        numero(p[0],-180,180)&&numero(p[1],-85,85),
        'Confira as coordenadas. A longitude vai de −180 a 180 e a latitude de −85 a 85.')
      exigir(++limites.vertices<=maxVertices,'O mapa comporta até 100 mil coordenadas de desenhos.')
    }
    function linha(l,anel=false){
      exigir(lista(l,anel?4:2),anel?'O contorno da área está incompleto.':'Uma linha requer pelo menos dois pontos.')
      l.forEach(posicao)
      const [a,b]=l[0]
      const outro=l.find(([x,y])=>x!==a||y!==b)
      exigir(outro,'Escolha pelo menos dois pontos distintos.')
      if(anel){
        exigir(l.at(-1)[0]===a&&l.at(-1)[1]===b,'Feche a área repetindo o primeiro ponto no final.')
        exigir(l.some(([x,y])=>(x-a)*(outro[1]-b)!==(y-b)*(outro[0]-a)),
          'Uma área requer pelo menos três pontos fora de uma mesma reta.')
      }
    }
    function poligono(p){
      exigir(lista(p),'A área não tem contorno.')
      p.forEach(anel=>linha(anel,true))
    }
    exigir(lista(c),'Geometria sem coordenadas.')
    switch(type){
      case 'Point': posicao(c);limites.pontos++;break
      case 'MultiPoint': c.forEach(posicao);limites.pontos+=c.length;break
      case 'LineString': linha(c);return 'linha'
      case 'MultiLineString': c.forEach(l=>linha(l));return 'linha'
      case 'Polygon': poligono(c);return 'area'
      case 'MultiPolygon': c.forEach(poligono);return 'area'
      default: throw new Error('Use pontos, linhas ou polígonos em GeoJSON.')
    }
    exigir(limites.pontos<=maxItens,'O mapa comporta até 6 mil pontos em Meus dados.')
    return 'ponto'
  }
  function validarDesenhos(lista){
    exigir(Array.isArray(lista)&&lista.length<=maxItens,'O mapa comporta até 6 mil itens em Meus dados.')
    const ids=new Set(),limites={vertices:0,pontos:0}
    for(const x of lista){
      chaves(x,{id:1,nome:1,tipo:1,cor:1,nota:1,geometry:1})
      exigir(typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,64}$/.test(x.id)&&!ids.has(x.id),'Identificador repetido ou inválido em Meus dados.')
      ids.add(x.id)
      exigir(texto(x.nome,120)&&texto(x.nota,1200,true),'Informe um nome de até 120 caracteres e uma anotação de até 1.200.')
      exigir(cor(x.cor)||x.cor==='','Use uma cor com seis dígitos, como #267a67.')
      const tipo=validarGeometria(x.geometry,limites)
      exigir(x.tipo===tipo||x.tipo==='texto'&&x.geometry.type==='Point','O tipo de desenho não corresponde à geometria.')
    }
  }
  function validarEscala(escala){
    if(escala===null)return
    chaves(escala,{k:1,titulo:1,faixas:1})
    exigir(['estados','municipios'].includes(escala.k)&&texto(escala.titulo,64)&&Array.isArray(escala.faixas)&&
      numero(escala.faixas.length,1,5),'Escala de cores inválida.')
    for(const f of escala.faixas){
      chaves(f,{cor:1,nome:1})
      exigir(cor(f.cor)&&texto(f.nome,100),'Confira os nomes e as cores da legenda.')
    }
  }
  // Não deixar na legenda cores que perderam todos os itens classificados.
  function revisarFaixas(p){
    if(!p.escala)return
    const usadas=new Set(Object.values(p.estilos).filter(s=>s.valor!==undefined).map(s=>s.cor))
    p.escala.faixas=p.escala.faixas.filter(f=>usadas.has(f.cor))
    if(!p.escala.faixas.length)p.escala=null
  }
  function validarProjeto(p){
    const base=novoProjeto()
    chaves(p,base)
    exigir(p.versao===base.versao&&texto(p.nome,80)&&typeof p.tema==='string'&&Object.hasOwn(paletas,p.tema))
    exigir(Array.isArray(p.ordem)&&p.ordem.length===KEYS.length&&KEYS.every(k=>p.ordem.includes(k)))
    chaves(p.cam,base.cam)
    exigir(numero(p.cam.lon,-180,180)&&numero(p.cam.lat,-85,85)&&numero(p.cam.z,.6,160),'Posição ou zoom do mapa inválido.')
    chaves(p.filtros,base.filtros)
    const {uf,regiao,br,min,max}=p.filtros
    exigir((uf===''||porUF.has(uf))&&(regiao===''||nomesRegiao.includes(regiao))&&
      (!uf||!regiao||porUF.get(uf).regiao===regiao)&&(br===''||D.rodovias.some(x=>x.numero===br))&&
      [min,max].every(v=>typeof v==='string'&&(v===''||/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(v)&&numero(+v,0,999999999)&&Number.isInteger(+v)))&&
      (!max||+max>=+min),'Confira os filtros do projeto.')
    chaves(p.camadas,base.camadas)
    for(const k of KEYS)validarEstilo(k,p.camadas[k],base.camadas[k])
    validarDesenhos(p.meus)
    validarEscala(p.escala)
    exigir(objeto(p.estilos))
    const ids=new Map()
    for(const [chave,s] of Object.entries(p.estilos)){
      const i=chave.indexOf(':'),k=chave.slice(0,i)
      exigir(i>0&&KEYS.includes(k))
      if(!ids.has(k))ids.set(k,new Set((k==='meus'?p.meus:items(k)).map(x=>x.id)))
      exigir(ids.get(k).has(chave.slice(i+1)),'O projeto se refere a um item desconhecido.')
      validarEstilo(k,s,base.camadas[k],true)
      exigir(s.valor===undefined||k===p.escala?.k&&p.escala.faixas.some(f=>f.cor===s.cor),'Valor sem escala de cores correspondente.')
    }
    revisarFaixas(p)
    return p
  }
  function lerJSON(conteudo){
    try{return JSON.parse(conteudo.replace(/^\uFEFF/,''))}
    catch{throw new Error('O JSON está incompleto ou mal formatado. Confira o arquivo.')}
  }

  function campo(box,titulo,nome,tipo,valor,atributos={}){
    const label=el('label',titulo,'campo')
    const entrada=el(['textarea','select'].includes(tipo)?tipo:'input')
    if(entrada.tagName==='INPUT')entrada.type=tipo
    entrada.name=nome
    Object.assign(entrada,atributos)
    if(tipo==='checkbox')entrada.checked=valor
    else if(valor!=null)entrada.value=valor
    label.append(entrada)
    box.append(label)
    return entrada
  }
  function formulario(titulo,confirmar){
    const box=modal(titulo),form=el('form'),campos=el('div'),erro=el('p','','erro'),acoes=el('div',null,'acoes')
    campos.style.display='contents'
    const enviar=botao(confirmar,null,'primario')
    enviar.type='submit'
    erro.setAttribute('role','alert')
    acoes.append(enviar)
    form.append(campos,erro,acoes)
    box.append(form)
    function aoEnviar(fn){
      form.onsubmit=async e=>{
        e.preventDefault()
        if(enviar.disabled)return
        enviar.disabled=true
        erro.textContent=''
        try{await fn()}
        catch(ex){erro.textContent=ex.message;erro.scrollIntoView({block:'nearest'})}
        finally{enviar.disabled=false}
      }
    }
    return {form,campos,erro,acoes,enviar,aoEnviar}
  }
  function editar(k,x){
    const l=P.camadas[k],s=x?estilo(k,x):l
    const titulo=x?(s.nome.length>48?'Editar item':'Editar '+s.nome):'Configurar '+l.nome
    const {campos,acoes,aoEnviar}=formulario(titulo,'Aplicar')
    const nome=campo(campos,'Nome','nome','text',s.nome,{required:true,maxLength:x?120:48})
    const grade=el('div',null,'grade')
    campos.append(grade)
    const regiao=x&&k==='estados'&&D.regioes.find(r=>r.nome===x.regiao)
    const inicial=s.cor||(regiao&&estilo('regioes',regiao).cor)||'#158378'
    const tinta=campo(grade,'Cor','cor','color',inicial)
    const opacidade=campo(grade,'Opacidade (%)','opacidade','number',+(s.opacidade*100).toFixed(5),{min:0,max:100,step:'any',required:true})
    const largura=campo(grade,'Espessura (px)','largura','number',s.largura,{min:.1,max:20,step:'any',required:true})
    const tamanho=campo(grade,'Tamanho (px)','tamanho','number',s.tamanho,{min:1,max:64,step:'any',required:true})
    const automatico=!x&&!padroes[k][2]?campo(campos,'Cores automáticas por região','automatico','checkbox',!s.cor):null
    const rotulos=campo(campos,'Mostrar nomes','rotulos','checkbox',s.rotulos)
    const chave=x&&k+':'+x.id
    if(x&&s.valor!==undefined)campos.append(el('p','Se mudar a cor, este item sairá da classificação da planilha.'))
    let ordem,nota
    if(!x){
      ordem=campo(campos,'Posição na lista de camadas','ordem','select')
      for(let i=KEYS.length-1;i>=0;i--){
        const nivel=KEYS.length-i
        ordem.append(new Option(nivel+(nivel===1?' · Topo':i===0?' · Fundo':''),String(i)))
      }
      ordem.value=P.ordem.indexOf(k)
      if(P.escala?.k===k)campos.append(botao('Remover escala da planilha',()=>{
        mudar(()=>{P.estilos=semEscala();P.escala=null})
        fechar()
      }))
    }else if(k==='meus'){
      nota=campo(campos,'Anotação','nota','textarea',x.nota,{maxLength:1200})
      campos.append(botao('Excluir desenho',()=>{
        mudar(()=>{
          P.meus=P.meus.filter(d=>d.id!==x.id)
          delete P.estilos[chave]
        })
        fechar()
        aviso('Desenho excluído. Use Desfazer para recuperá-lo.')
      },'','trash'))
    }
    let pintou=false
    tinta.oninput=()=>{pintou=true;if(automatico)automatico.checked=false}
    acoes.prepend(botao('Restaurar padrão',()=>{
      mudar(()=>{
        if(x){
          delete P.estilos[chave]
          revisarFaixas(P)
          if(k==='meus')x.cor=''
          if(k==='meus'&&x.tipo==='texto')P.estilos[chave]={tamanho:tamanhoTexto}
        }
        else P.camadas[k]=novoProjeto().camadas[k]
      })
      fechar()
    }))
    aoEnviar(()=>{
      const valores={nome:nome.value.trim(),largura:+largura.value,tamanho:+tamanho.value,
        opacidade:+opacidade.value/100,rotulos:rotulos.checked}
      if(pintou||tinta.value!==inicial.toLowerCase()||automatico&&!automatico.checked)valores.cor=tinta.value
      exigir(texto(valores.nome,x?120:48),'Digite um nome.')
      if(nota)exigir(texto(nota.value,1200,true),'Confira a anotação.')
      validarEstilo(k,valores,l,true)
      mudar(()=>{
        if(!x){
          Object.assign(l,valores)
          if(automatico?.checked)l.cor=''
          P.ordem.splice(P.ordem.indexOf(k),1)
          P.ordem.splice(+ordem.value,0,k)
        }else{
          const extra={...P.estilos[chave]}
          if(valores.cor&&valores.cor!==s.cor&&extra.valor!==undefined){
            delete extra.valor
            delete extra.corAnterior
          }
          for(const [campo,v] of Object.entries(valores))if(s[campo]!==v||campo==='cor')extra[campo]=v
          if(nota)x.nota=nota.value
          if(Object.keys(extra).length)P.estilos[chave]=extra
          revisarFaixas(P)
        }
      })
      fechar()
    })
    nome.focus()
  }
  function item(k,x){editar(k,x)}
  function camada(k){editar(k)}

  const tipoNome={ponto:'Ponto',linha:'Linha',area:'Área',texto:'Texto'}
  function incluir(novos){
    let seq=1
    const usados=new Set(P.meus.map(x=>x.id))
    for(const x of novos){
      while(usados.has('d'+seq))seq++
      x.id='d'+seq++
    }
    const lista=P.meus.concat(novos)
    validarDesenhos(lista)
    exigir(new Blob([JSON.stringify(lista)]).size<limiteArquivo,'Há muitos dados neste projeto. Divida os desenhos em mapas menores.')
    mudar(()=>{
      P.meus=lista
      P.camadas.meus.visivel=true
      if(!P.camadas.meus.opacidade)P.camadas.meus.opacidade=1
      for(const x of novos)if(x.tipo==='texto')P.estilos['meus:'+x.id]={tamanho:tamanhoTexto}
    })
  }
  function desenho(tipo,pontos){
    const geometria=tipo==='area'?{type:'Polygon',coordinates:[[...pontos,pontos[0]]]}:
      tipo==='linha'?{type:'LineString',coordinates:pontos}:{type:'Point',coordinates:pontos[0]}
    try{validarGeometria(geometria,{vertices:0,pontos:0})}
    catch(ex){aviso(ex.message);return}
    const {campos,aoEnviar}=formulario('Adicionar '+tipoNome[tipo].toLowerCase(),'Adicionar')
    const nome=campo(campos,tipo==='texto'?'Texto no mapa':'Nome','nome','text',tipo==='texto'?'':tipoNome[tipo]+' '+(P.meus.length+1),{required:true,maxLength:120})
    const tinta=campo(campos,'Cor','cor','color',P.camadas.meus.cor)
    const nota=campo(campos,'Anotação (opcional)','nota','textarea','',{maxLength:1200})
    nome.focus()
    nome.select()
    aoEnviar(()=>{
      const x={tipo,nome:nome.value.trim(),nota:nota.value,cor:tinta.value===P.camadas.meus.cor?'':tinta.value,geometry:geometria}
      incluir([x])
      fechar()
      selecionar('meus',x)
    })
  }

  function salvar(){
    const {campos,aoEnviar}=formulario('Salvar mapa','Salvar mapa')
    const nome=campo(campos,'Nome do mapa','nome','text',P.nome,{required:true,maxLength:80})
    campos.append(el('p','Use outro nome para criar uma cópia. Salvar com o mesmo nome atualiza o mapa neste navegador.'))
    nome.select()
    aoEnviar(()=>{
      const n=nome.value.trim()
      exigir(texto(n,80),'Digite um nome para o mapa.')
      const conteudo=JSON.stringify({...P,nome:n})
      try{localStorage.setItem(prefixo+n,conteudo)}
      catch{throw new Error('O navegador não pôde salvar o mapa. Em Exportar, baixe o projeto em JSON.')}
      P.nome=n
      fechar()
      aviso('Mapa “'+n+'” salvo neste navegador.')
    })
  }
  function abrir(){
    const box=modal('Abrir mapa'),erro=el('p','','erro')
    erro.setAttribute('role','alert')
    box.append(botao('Importar projeto JSON',()=>importar(true),'primario','upload'),el('h3','Neste navegador'))
    const nomes=[]
    try{
      for(let i=0;i<localStorage.length;i++){
        const chave=localStorage.key(i)
        if(chave?.startsWith(prefixo))nomes.push(chave.slice(prefixo.length))
      }
    }catch{erro.textContent='Armazenamento do navegador indisponível.'}
    if(!nomes.length)box.append(el('p','Nenhum mapa salvo aqui.'))
    for(const nome of nomes.sort((a,b)=>a.localeCompare(b,'pt-BR'))){
      const row=el('div',null,'acoes')
      row.append(botao(nome,()=>{
        try{
          substituir(validarProjeto(lerJSON(localStorage.getItem(prefixo+nome)??'')))
          fecharPainel()
        }
        catch(ex){erro.textContent='Não foi possível abrir o mapa. '+ex.message}
      },'','map'))
      box.append(row)
    }
    box.append(erro)
  }
  // A leitura de um CSV admite aspas duplas, quebras de linha em campos
  // entre aspas e vírgula decimal quando o separador é ponto e vírgula.
  function linhasCSV(conteudo){
    const dados=conteudo.replace(/\r\n?/g,'\n').trim()
    const cabecalho=dados.slice(0,dados.indexOf('\n'))
    const separador=cabecalho.includes(';')?';':cabecalho.includes('\t')?'\t':','
    const linhas=[]
    let linha=[],valor='',aspas=false,fechado=false
    for(let i=0;i<=dados.length;i++){
      const c=dados[i]??'\n'
      if(aspas){
        if(c!=='"')valor+=c
        else if(dados[i+1]==='"'){valor+='"';i++}
        else{aspas=false;fechado=true}
      }else if(c===separador||c==='\n'){
        exigir(linha.length<64,'A planilha pode ter até 64 colunas.')
        linha.push(valor.trim())
        valor=''
        fechado=false
        if(c==='\n'){
          if(linha.length>1||linha[0])linhas.push(linha)
          exigir(linhas.length<=maxItens+1,'Use uma planilha de até 6 mil registros.')
          linha=[]
        }
      }else if(fechado){
        exigir(c===' '||c==='\t','Confira as aspas do CSV no registro '+(linhas.length+1)+'.')
      }else if(c==='"'){
        exigir(!valor.trim(),'Confira as aspas do CSV no registro '+(linhas.length+1)+'.')
        aspas=true
        valor=''
      }else valor+=c
      exigir(valor.length<=4096,'Um dos campos do CSV é longo demais.')
    }
    exigir(!aspas,'Há um campo com aspas abertas no CSV.')
    exigir(linhas.length>=2,'O CSV deve conter cabeçalho e pelo menos um registro.')
    return linhas
  }
  function lerCSV(conteudo){
    const linhas=linhasCSV(conteudo)
    const nomes=linhas.shift().map(norm)
    exigir(nomes.every(Boolean)&&new Set(nomes).size===nomes.length,'Confira os títulos das colunas. Use nomes únicos e preencha todos.')
    const indice=(...opcoes)=>nomes.findIndex(n=>opcoes.includes(n))
    const lat=indice('latitude','lat'),lon=indice('longitude','lon','lng','long')
    const nome=indice('nome','name'),tinta=indice('cor','color'),nota=indice('nota','anotacao','descricao')
    const municipio=indice('codigo ibge','ibge','cod ibge','codigo municipio'),uf=indice('uf'),valor=indice('valor')
    const pontos=lat>=0&&lon>=0
    exigir(pontos||lat<0&&lon<0&&(municipio>=0||uf>=0)&&valor>=0,
      'Use nome,latitude,longitude para pontos ou uf,valor ou codigo_ibge,valor para colorir áreas.')
    const k=municipio>=0?'municipios':'estados'
    const porCodigo=municipio>=0?new Map(D.municipios.map(x=>[x.id,x])):porUF
    const novos=[],valores=new Map()
    linhas.forEach((l,i)=>{
      const registro='Registro '+(i+1)+' do CSV. '
      exigir(l.length===nomes.length,registro+'A quantidade de colunas difere do cabeçalho.')
      function decimal(coluna){
        const s=l[coluna].replace(',','.')
        exigir(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)&&Number.isFinite(+s),
          registro+'Confira o número na coluna '+nomes[coluna]+'.')
        return +s
      }
      if(pontos){
        const a=decimal(lon),b=decimal(lat)
        exigir(numero(a,-180,180)&&numero(b,-85,85),registro+'Longitude ou latitude fora dos limites do mapa.')
        exigir(!l[tinta]||cor(l[tinta]),registro+'Use uma cor com seis dígitos, como #267a67.')
        novos.push({nome:l[nome]??'Ponto '+(i+1),nota:l[nota]??'',cor:l[tinta]??'',tipo:'ponto',
          geometry:{type:'Point',coordinates:[a,b]}})
      }else{
        const id=municipio>=0?l[municipio]:l[uf].toUpperCase()
        const x=porCodigo.get(id)
        exigir(x,registro+(municipio>=0?'Use um código IBGE de município com sete dígitos.':'Use uma sigla de UF válida.'))
        exigir(!valores.has(x.id),registro+'Há uma área repetida.')
        valores.set(x.id,decimal(valor))
      }
    })
    return pontos?{novos}:{k,valores}
  }
  function lerGeoJSON(raiz){
    exigir(objeto(raiz),'GeoJSON inválido. Confira a estrutura do arquivo.')
    const novos=[]
    function geometria(g,p,nivel=0){
      exigir(objeto(g)&&nivel<=8,'Confira a geometria do GeoJSON.')
      if(g.type==='GeometryCollection'){
        exigir(Array.isArray(g.geometries)&&g.geometries.length,'Coleção de geometrias vazia.')
        for(const parte of g.geometries)geometria(parte,p,nivel+1)
        return
      }
      const tipo=['Point','MultiPoint'].includes(g.type)?'ponto':
        ['LineString','MultiLineString'].includes(g.type)?'linha':'area'
      const nome=p.nome??p.name??tipoNome[tipo]+' '+(novos.length+1)
      const nota=p.nota??p.anotacao??p.descricao??p.description??''
      const tinta=p.cor??p.color??''
      exigir(novos.length<maxItens,'O arquivo ultrapassa 6 mil itens.')
      novos.push({tipo,nome,nota,cor:tinta,geometry:{type:g.type,coordinates:g.coordinates}})
    }
    if(raiz.type==='FeatureCollection'||raiz.type==='Feature'){
      const features=raiz.type==='Feature'?[raiz]:raiz.features
      exigir(Array.isArray(features)&&features.length,'O GeoJSON precisa conter pelo menos um item.')
      for(const f of features){
        exigir(objeto(f)&&f.type==='Feature'&&(f.properties==null||objeto(f.properties)),'Item GeoJSON inválido. Confira o tipo e as propriedades.')
        geometria(f.geometry,f.properties??{})
      }
    }else geometria(raiz,{})
    return {novos}
  }

  // Há uma escala de planilha ativa por projeto. Preservar os nomes, tamanhos
  // e demais ajustes manuais ao trocar ou remover a classificação.
  function semEscala(){
    const estilos={...P.estilos}
    for(const [id,s] of Object.entries(estilos)){
      if(s.valor===undefined)continue
      const {cor,valor,corAnterior,...resto}=s
      if(corAnterior)resto.cor=corAnterior
      if(Object.keys(resto).length)estilos[id]=resto
      else delete estilos[id]
    }
    return estilos
  }
  function colorir(k,valores){
    const estilos=semEscala()
    const cores=['#e7f1be','#abd9b0','#69b9ab','#31858d','#11576e']
    const distintos=[...new Set(valores.values())].sort((a,b)=>a-b)
    const n=Math.min(cores.length,distintos.length)
    const faixas=[],tintas=new Map()
    const formatar=v=>v.toLocaleString('pt-BR',{maximumSignificantDigits:17,
      notation:Math.abs(v)>=1e15||v!==0&&Math.abs(v)<1e-6?'scientific':'standard'})
    for(let i=0;i<n;i++){
      const grupo=distintos.slice(Math.floor(i*distintos.length/n),Math.floor((i+1)*distintos.length/n))
      const cor=cores[n===1?3:Math.round(i*(cores.length-1)/(n-1))]
      const nome=grupo.length===1?formatar(grupo[0]):formatar(grupo[0])+' a '+formatar(grupo.at(-1))
      faixas.push({cor,nome})
      for(const valor of grupo)tintas.set(valor,cor)
    }
    for(const [id,valor] of valores){
      const chave=k+':'+id
      if(estilos[chave]?.cor)estilos[chave]={...estilos[chave],corAnterior:estilos[chave].cor}
      estilos[chave]={...estilos[chave],cor:tintas.get(valor),valor}
    }
    const escala={k,titulo:k==='estados'?'Valor por UF':'Valor por município',faixas}
    validarEscala(escala)
    mudar(()=>{
      P.estilos=estilos
      P.escala=escala
      P.camadas[k].visivel=true
      if(!P.camadas[k].opacidade)P.camadas[k].opacidade=1
    })
  }
  function importar(projeto=false){
    const {campos,form,aoEnviar}=formulario(projeto?'Importar projeto JSON':'Importar dados','Importar')
    const arquivo=campo(campos,projeto?'Arquivo do projeto':'Arquivo CSV, GeoJSON ou JSON','arquivo','file',null,
      {required:true,accept:projeto?'.json':'.csv,.geojson,.json'})
    if(!projeto){
      campos.append(el('h3','Como preparar a planilha'),
        el('p','Pontos → nome,latitude,longitude\nEstados → uf,valor\nMunicípios → codigo_ibge,valor'),
        el('p','Use CSV em UTF-8, separado por vírgula ou ponto e vírgula. A nova escala de cores substitui a anterior.'),
        el('p','O GeoJSON aceita pontos, linhas e áreas em longitude e latitude, com nome, cor e nota opcionais.'))
    }
    campos.append(el('p','Abrir um projeto JSON substitui o mapa atual. Salve as alterações que quiser manter.'))
    aoEnviar(async()=>{
      const f=arquivo.files[0]
      const ext=f?.name.split('.').pop().toLowerCase()
      exigir(projeto?ext==='json':['csv','geojson','json'].includes(ext),projeto?'Escolha um projeto JSON.':'Escolha um CSV, GeoJSON ou JSON.')
      exigir(f.size<=(ext==='json'?limiteArquivo*2:limiteArquivo),'Use até 8 MB para CSV ou GeoJSON ou 16 MB para um projeto JSON.')
      let conteudo
      try{conteudo=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())}
      catch{throw new Error('Não foi possível ler o arquivo. Confira a codificação UTF-8.')}
      if(!form.isConnected||!$('dialogo').open||arquivo.files[0]!==f)return
      const raiz=ext==='csv'?null:lerJSON(conteudo)
      if(projeto||ext==='json'&&(!objeto(raiz)||Object.hasOwn(raiz,'versao')||!raiz.type)){
        substituir(validarProjeto(raiz))
        fecharPainel()
        aviso('Mapa aberto.')
        return
      }
      const {novos,k,valores}=ext==='csv'?lerCSV(conteudo):lerGeoJSON(raiz)
      if(novos)incluir(novos)
      else colorir(k,valores)
      fechar()
      modo('navegar')
      fecharPainel()
      M.home()
      const n=novos?novos.length:valores.size
      aviso(n===1?'1 item importado.':fmt(n)+' itens importados.')
    })
  }

  const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  function imagem(){
    const w=$('mapa').clientWidth,h=$('mapa').clientHeight
    const largura=Math.max(320,w),fonte='Segoe UI, Arial, sans-serif'
    const rodape=[],ctx=el('canvas').getContext('2d')
    let y=h+26
    function escrever(t,x,tam,peso=400){
      ctx.font=peso+' '+tam+'px '+fonte
      let linha=''
      const limite=largura-x-18
      function emitir(){
        rodape.push('<text x="'+x+'" y="'+y+'" font-size="'+tam+'" font-weight="'+peso+'">'+xml(linha)+'</text>')
        linha=''
      }
      for(const palavra of String(t).split(/\s+/)){
        if(linha&&ctx.measureText(linha+' '+palavra).width>limite){emitir();y+=tam+6}
        if(linha)linha+=' '
        for(const letra of palavra){
          if(linha&&ctx.measureText(linha+letra).width>limite){emitir();y+=tam+6}
          linha+=letra
        }
      }
      emitir()
    }
    escrever(P.nome+'  ·  Legenda',18,16,700)
    y+=26
    let x=18
    ctx.font='13px '+fonte
    const linhas=legenda()
    if(!linhas.length)escrever('Nenhuma camada visível',18,13)
    for(const l of linhas){
      const tam=ctx.measureText(l.nome).width+42
      if(x>18&&x+tam>largura){y+=24;x=18}
      if(['rios','rodovias','planejada'].includes(l.k)){
        rodape.push('<path d="M'+x+' '+(y-5)+'h16" stroke="'+xml(l.cor)+'" stroke-width="3"'+(l.k==='planejada'?' stroke-dasharray="4 2"':'')+'/>')
      }else if(['sede','capitais','meus'].includes(l.k)){
        rodape.push('<path d="M'+(x+1)+' '+(y-5)+'a6 6 0 1 0 12 0a6 6 0 1 0 -12 0" stroke="#374f58" stroke-width=".6" fill="'+xml(l.cor)+'"/>')
        if(l.k==='capitais')rodape.push('<circle cx="'+(x+7)+'" cy="'+(y-5)+'" r="2.4" fill="white"/>')
      }else rodape.push('<rect x="'+x+'" y="'+(y-11)+'" width="14" height="12" rx="3" stroke="#374f58" stroke-width=".5" fill="'+xml(l.cor)+'"/>')
      escrever(l.nome,x+22,13)
      x+=Math.ceil(tam)
    }
    y+=26
    escrever('Fontes e créditos · '+creditos,18,12)
    const altura=y+18
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+largura+'" height="'+altura+'" viewBox="0 0 '+largura+' '+altura+'">'+
      '<title>'+xml(P.nome)+'</title><rect width="100%" height="100%" fill="white"/>'+M.svg()+
      '<g font-family="'+fonte+'" fill="#173c40">'+rodape.join('')+'</g></svg>'
    return {largura,altura,blob:new Blob([svg],{type:'image/svg+xml;charset=utf-8'})}
  }
  async function png({largura,altura,blob}){
    const url=URL.createObjectURL(blob)
    try{
      const img=new Image()
      img.src=url
      await img.decode()
      const canvas=el('canvas'),fator=Math.min(2,8192/largura,8192/altura,Math.sqrt(16000000/(largura*altura)))
      canvas.width=Math.round(largura*fator)
      canvas.height=Math.round(altura*fator)
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
      const resultado=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
      exigir(resultado,'Falha ao gerar PNG.')
      return resultado
    }finally{URL.revokeObjectURL(url)}
  }
  function baixar(blob,ext){
    const a=el('a')
    a.href=URL.createObjectURL(blob)
    a.download=(norm(P.nome).replaceAll(' ','-')||'mapa')+'.'+ext
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  function exportar(){
    const box=modal('Exportar mapa'),acoes=el('div',null,'acoes'),erro=el('p','','erro')
    erro.setAttribute('role','alert')
    const formato=(nome,ext)=>botao(nome,async()=>{
      for(const b of box.querySelectorAll('button'))b.disabled=true
      try{
        const blob=ext==='json'?new Blob([JSON.stringify(P)],{type:'application/json'}):
          ext==='svg'?imagem().blob:await png(imagem())
        if(!acoes.isConnected||!$('dialogo').open)return
        baixar(blob,ext)
        fechar()
      }catch{erro.textContent='Não foi possível gerar o arquivo. Tente outro formato ou reduza o tamanho da janela.'}
      finally{for(const b of box.querySelectorAll('button'))b.disabled=false}
    },ext==='png'?'primario':'','download')
    acoes.append(formato('Imagem PNG','png'),formato('Vetor SVG','svg'))
    box.append(el('p','As imagens incluem a vista atual, a legenda e os créditos.'),acoes,
      el('h3','Continuar a edição em outro lugar'),formato('Projeto JSON','json'),erro)
  }
  return {camada,item,desenho,salvar,abrir,importar,exportar}
})()
