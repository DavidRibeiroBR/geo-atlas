// Plano Mercator em graus. A mesma cena produz os pixels da tela e os vetores da exportação.
const M=(()=>{
  const tela=$('mapa'), ctx=tela.getContext('2d')
  const cache=document.createElement('canvas'), tinta=cache.getContext('2d')
  const rad=Math.PI/180, limite=(x,a,b)=>Math.max(a,Math.min(b,x))
  const mer=lat=>-Math.asinh(Math.tan(limite(lat,-85,85)*rad))/rad
  const latDe=y=>Math.atan(Math.sinh(-y*rad))/rad
  const formas=new WeakMap(), toques=new Map()
  const temas={
    // água, terra, fronteira, grade, países, oceano, tinta, halo, limite estadual, seleção
    claro:['#e0eff3','#f1efe7','#c6c7bb','#7da3ad','#676e67','#47717e','#183739','#ffffff','#ffffff','#064f56'],
    escuro:['#112732','#233a42','#456068','#6b939f','#b6ced0','#99bec8','#ffffff','#142f39','#dfedf2','#fff176'],
    papel:['#f7fafb','#efeee9','#c9c7bf','#96a1a4','#4b5454','#53616a','#14262b','#ffffff','#ffffff','#0e4354'],
    contraste:['#06112c','#333b51','#9faccb','#a5c9e0','#ffffff','#ffffff','#060c18','#ffffff','#050e22','#ffef00']
  }
  let w=0,h=0,dpr=1,margem=0,base=1,cy=0,cena,quadro,repouso,refazer=true
  let sobre=null,apontador=null,gesto=null,teclado=false
  function camera(){
    const s=base*P.cam.z
    return {s,x:w/2-P.cam.lon*s,y:cy-mer(P.cam.lat)*s}
  }
  function terra(x,y,v=camera()){return [(x-v.x)/v.s,latDe((y-v.y)/v.s)]}
  function pixel([lon,lat],v){return [lon*v.s+v.x,mer(lat)*v.s+v.y]}
  function ancorar([lon,lat],x,y,z){
    z=limite(z,.6,160)
    P.cam={z,lon:limite(lon+(w/2-x)/(base*z),-180,180),lat:limite(latDe(mer(lat)+(cy-y)/(base*z)),-85,85)}
  }
  function medirTela(){
    const largura=tela.clientWidth,altura=tela.clientHeight,densidade=Math.min(2,window.devicePixelRatio||1)
    if(!largura||!altura||largura===w&&altura===h&&densidade===dpr)return
    w=largura; h=altura; dpr=densidade
    margem=Math.round(Math.min(180,w*.14,h*.2))
    tela.width=Math.round(w*dpr); tela.height=Math.round(h*dpr)
    cache.width=Math.round((w+2*margem)*dpr); cache.height=Math.round((h+2*margem)*dpr)
    base=Math.min(w/45.5,h/47,Math.max(h*.7,h-94)/41.5)
    cy=h/2+limite(76+base*20.45-h/2,0,30)
    if(w<650&&h>1.35*w)cy=Math.max(73+base*20.45,h*.44)
    draw()
  }

  // Um caminho por feição, preservando furos, ilhas, lacunas e trechos planejados.
  function geometria(g,situacoes){
    let forma=formas.get(g)
    if(forma)return forma
    const c=g.coordinates,poligono=g.type.endsWith('Polygon'),ponto=g.type.endsWith('Point')
    const partes=g.type==='MultiPolygon'?c.flat():g.type==='LineString'?[c]:
      ponto?(g.type==='Point'?[c]:c).map(p=>[p]):c
    let x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity
    const caminhos=[new Path2D()],indices=[]
    partes.forEach((linha,i)=>{
      const grupo=situacoes&&['PLA','TRV'].includes(situacoes[i])?1:0
      indices.push(grupo)
      const path=caminhos[grupo]??=new Path2D()
      for(let j=0;j<linha.length;j++){
        const x=linha[j][0],y=mer(linha[j][1])
        x1=Math.min(x1,x); x2=Math.max(x2,x); y1=Math.min(y1,y); y2=Math.max(y2,y)
        if(j===0)path.moveTo(x,y)
        else path.lineTo(x,y)
      }
      if(poligono)path.closePath()
    })
    forma={partes,indices,caminhos,x1,y1,x2,y2,poligono,ponto}
    formas.set(g,forma)
    return forma
  }
  function formaDe(k,item){
    if(k==='capitais'||!item.geometry){
      if(!formas.has(item))formas.set(item,geometria({type:'Point',coordinates:[item.lon,item.lat]}))
      return formas.get(item)
    }
    return geometria(item.geometry,item.situacoes)
  }
  function enquadra(f,v,p){
    return f.x1*v.s+v.x<=w+p&&f.x2*v.s+v.x>=-p&&f.y1*v.s+v.y<=h+p&&f.y2*v.s+v.y>=-p
  }
  const casas=x=>Math.round(x*100)/100
  const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
  function vetor(f,v,grupo){
    let d=''
    for(let i=0;i<f.partes.length;i++){
      if(f.indices[i]!==grupo)continue
      const linha=f.partes[i]
      for(let j=0;j<linha.length;j++){
        const [x,y]=pixel(linha[j],v)
        d+=(j?'L':'M')+casas(x)+' '+casas(y)
      }
      if(f.poligono)d+='Z'
    }
    return d
  }
  function pintar(g,v,f,cor,borda,esp,alpha,saida){
    if(!alpha||!cor&&!borda)return
    if(!saida){
      g.save(); g.translate(v.x,v.y); g.scale(v.s,v.s)
      g.globalAlpha=alpha
      g.fillStyle=cor||'transparent'; g.strokeStyle=borda||'transparent'; g.lineWidth=esp/v.s
    }
    f.caminhos.forEach((path,i)=>{
      if(saida){
        saida.push('<path d="'+vetor(f,v,i)+'" fill="'+(cor||'none')+'" stroke="'+(borda||'none')+'" stroke-width="'+esp+'" opacity="'+alpha+'"'+(i?' stroke-dasharray="5 4"':'')+'/>')
      }else{
        if(cor)g.fill(path,'evenodd')
        if(i)g.setLineDash([5/v.s,4/v.s])
        if(borda&&esp>0)g.stroke(path)
      }
    })
    if(!saida)g.restore()
  }
  function bola(g,x,y,r,cor,borda,esp,alpha,saida){
    if(saida){
      saida.push('<circle cx="'+casas(x)+'" cy="'+casas(y)+'" r="'+r+'" fill="'+(cor||'none')+'" stroke="'+(borda||'none')+'" stroke-width="'+esp+'" opacity="'+alpha+'"/>')
    }else{
      g.save(); g.globalAlpha=alpha
      g.beginPath(); g.arc(x,y,r,0,2*Math.PI)
      if(cor){g.fillStyle=cor; g.fill()}
      if(borda&&esp>0){g.strokeStyle=borda; g.lineWidth=esp; g.stroke()}
      g.restore()
    }
  }

  const paises={
    VEN:[-66.9,5.7],COL:[-73.9,2.8],ECU:[-78.4,-1.6],PER:[-75.7,-9.5],BOL:[-64.4,-17.1],
    PRY:[-59.4,-23],ARG:[-64.4,-30.1],URY:[-56.7,-33.1],CHL:[-70.9,-25],
    GUY:[-58.8,4.3],SUR:[-55.9,4.3],GUF:[-53.2,4.1]
  }
  // Algumas sedes coincidem com o centro gráfico da UF. A sigla ocupa outra posição interna.
  const ancoras={
    AM:[-64.3,-5.65],PA:[-53.65,-4.7],RR:[-61.5,1.15],RO:[-62.6,-11.1],AC:[-70.5,-8.65],
    AP:[-52,1.75],TO:[-48.25,-8.35],MS:[-54.9,-18.85],MT:[-56,-12.5],GO:[-50.65,-15.4],
    MG:[-44.55,-18.2],BA:[-41.7,-12.15],MA:[-45.7,-5.6],CE:[-39.5,-5.55],RN:[-36.85,-5.8],
    ES:[-40.75,-19],SE:[-37.7,-10.45],AL:[-36.6,-9.38],RJ:[-42.05,-22.13],SP:[-49,-22]
  }
  const principais=['Brasília','Manaus','Belém','Fortaleza','Salvador','São Paulo','Rio de Janeiro','Belo Horizonte','Porto Alegre','Recife','Cuiabá','Curitiba']
  function fundo(g,v,cores,saida){
    const [agua,solo,borda,grade]=cores
    if(saida)saida.push('<rect width="'+w+'" height="'+h+'" fill="'+agua+'"/>')
    else{
      g.setTransform(dpr,0,0,dpr,margem*dpr,margem*dpr)
      g.lineJoin='round'; g.lineCap='round'; g.fillStyle=agua
      g.fillRect(-margem,-margem,w+2*margem,h+2*margem)
    }
    for(const item of D.paises){
      const f=formaDe('paises',item)
      if(enquadra(f,v,margem))pintar(g,v,f,solo,borda,1,1,saida)
    }
    // Faixa de contexto contínua sob os polígonos filtrados ou sem preenchimento.
    for(const item of D.estados){
      const f=formaDe('estados',item)
      if(enquadra(f,v,margem))pintar(g,v,f,solo,solo,1,1,saida)
    }
    const passo=[.05,.1,.25,.5,1,2,5,10,20,30].find(p=>p*v.s>82)||30
    const a=terra(-margem,-margem,v),b=terra(w+margem,h+margem,v)
    const linhas=[]
    for(let x=Math.ceil(a[0]/passo)*passo;x<=b[0];x+=passo)linhas.push([[x,a[1]],[x,b[1]]])
    for(let y=Math.ceil(b[1]/passo)*passo;y<=a[1];y+=passo)linhas.push([[a[0],y],[b[0],y]])
    pintar(g,v,geometria({type:'MultiLineString',coordinates:linhas}),null,grade,.85,.23,saida)
  }

  function compor(saida){
    const v=camera(),g=tinta,cores=temas[P.tema],z=P.cam.z
    const [, , , ,pais,oceano,texto,halo,divisa]=cores
    const alvos=[],reservas=[],nomes=[],rotulos=[]
    // Respeitar a área ocupada por controles flutuantes, mesmo após recolher a legenda.
    if(!saida){
      const b=tela.getBoundingClientRect()
      for(const node of document.querySelectorAll('#vista .ferramentas, #vista .zoom, #legenda, #vista .bussola, #vista .escala, #coords, #instrucao, #detalhes')){
        const r=node.getBoundingClientRect()
        if(r.width&&r.height)reservas.push([r.left-b.left-3,r.top-b.top-3,r.right-b.left+3,r.bottom-b.top+3])
      }
    }
    const ampliado=v.s>=26,desktop=v.s>=12
    fundo(g,v,cores,saida)
    function propor(nome,pos,tam,peso,prioridade,op={}){
      const [x,y]=pixel(pos,v)
      if(x<-120||x>w+120||y<-36||y>h+36||!nome)return
      nomes.push({nome,x,y,tam,peso,prioridade,...op})
    }
    for(const item of D.paises){
      if(!paises[item.id]||!ampliado&&['SUR','GUF','GUY','CHL'].includes(item.id))continue
      propor(item.nome.toUpperCase(),paises[item.id],desktop?11:9,600,5,{cor:pais,espaco:desktop?1.7:1,linha:0})
    }
    propor('OCEANO ATLÂNTICO',[-30,-15.6],desktop?11:10,600,4,{cor:oceano,espaco:2.2,linha:0})
    for(const k of P.ordem){
      if(!P.camadas[k].visivel)continue
      for(const item of items(k)){
        if(!visivel(k,item))continue
        const f=formaDe(k,item)
        if(!enquadra(f,v,margem))continue
        const s=estilo(k,item),extra=P.estilos[k+':'+item.id],alpha=s.opacidade
        if(!alpha)continue
        const editado=extra?.nome&&s.nome!==item.nome
        const alvo={k,item,f,s},op={alvo,alpha}
        const centro=item.lon!=null?[item.lon,item.lat]:[(f.x1+f.x2)/2,latDe((f.y1+f.y2)/2)]
        const especial=extra?.cor||editado
        let cor=null,borda=s.cor,esp=s.largura,forca=alpha
        if(k==='regioes'){
          cor=s.cor; borda=s.cor
          if(s.rotulos)propor(s.nome,centro,s.tamanho,700,45,op)
        }else if(k==='estados'){
          cor=s.cor; borda=divisa
          if(s.rotulos){
            const pos=ancoras[item.sigla]||centro
            const longo=editado||v.s>54
            const tam=s.tamanho*(desktop?1:.85)
            if(item.sigla!=='DF'||longo||!P.camadas.capitais.visivel)
              propor(longo?s.nome:item.sigla,pos,tam,700,editado?99:64,{...op,linha:2,espaco:.45,uf:true})
          }
        }else if(k==='municipios'){
          cor=extra?.cor
          if(!especial&&item.geometry&&v.s<32){
            if((item.pop||0)<200000&&!P.filtros.uf&&!P.filtros.min&&!P.filtros.max)continue
          }
          if(!extra?.cor)forca*=limite(v.s/90,.23,.87)
          if(s.rotulos&&(especial||v.s>=65))propor(s.nome,centro,s.tamanho,500,editado?96:20+Math.log10((item.pop||0)+1),op)
        }else if(k==='rios'||k==='rodovias'){
          const rio=k==='rios'
          if(!ampliado&&!especial){
            esp*=rio?(item.km>1100?.82:.61):.63
            forca*=rio?(item.km>1100?.81:.67):.83
          }
          if(s.rotulos&&(editado||ampliado||!rio&&P.filtros.br)){
            const linha=f.partes[Math.floor(f.partes.length/2)]
            const tintaLinha=P.tema==='escuro'?(rio?'#bdefff':'#ffcb93'):(rio?'#175a78':'#8e3017')
            if(linha?.length)propor(s.nome,linha[Math.floor(linha.length/2)],s.tamanho,600,editado?96:30,{...op,cor:tintaLinha})
          }
        }else if(k==='meus'){
          if(f.poligono){
            pintar(g,v,f,s.cor,null,0,alpha*.28,saida)
          }
          if(!f.ponto&&s.rotulos)propor(s.nome,centro,Math.max(12,s.tamanho),600,95,op)
        }
        alvos.push(alvo)
        if(f.ponto){
          for(const [p] of f.partes){
            const [x,y]=pixel(p,v)
            const capital=k==='capitais',anotacao=item.tipo==='texto'
            const raio=capital?s.tamanho*(desktop?.84:.65):k==='municipios'?Math.max(2,s.tamanho*.25):s.tamanho
            if(!anotacao){
              bola(g,x,y,raio,s.cor,halo,s.largura,alpha,saida)
              if(capital)bola(g,x,y,raio*.4,halo,null,0,alpha,saida)
              reservas.push([x-raio-1,y-raio-1,x+raio+1,y+raio+1])
            }
            if(k==='municipios'){
              if(s.rotulos&&v.s>=32)propor(s.nome,p,s.tamanho,600,81,{...op,raio:raio+3})
              continue
            }
            if(!s.rotulos&&!anotacao)continue
            const ordem=principais.indexOf(item.nome)
            if(!capital||editado||ampliado||desktop&&(ordem>=0||v.s>=18)){
              const pri=capital&&!editado?(ordem<0?39:58-ordem):98
              const tamanho=anotacao?s.tamanho:Math.max(11,s.tamanho+6.5)
              propor(s.nome,p,tamanho,600,pri,{...op,raio:anotacao?0:raio+4,cor:anotacao?s.cor:texto,anotacao})
            }
          }
        }else pintar(g,v,f,cor,borda,esp,forca,saida)
      }
    }
    if(P.filtros.uf&&(P.camadas.regioes.visivel||P.camadas.estados.visivel)){
      const uf=porUF.get(P.filtros.uf)
      if(uf)pintar(g,v,formaDe('estados',uf),null,cores[9],2.2,1,saida)
    }
    // Os retângulos dos símbolos e dos nomes prioritários excluem os candidatos seguintes.
    g.save(); g.textAlign='center'; g.textBaseline='middle'
    const fonte='Segoe UI, Arial, sans-serif'
    for(const n of nomes.sort((a,b)=>b.prioridade-a.prioridade)){
      const {nome,x,y,tam,peso,alvo,raio=0,alpha=1,espaco=0,cor=texto,linha=3}=n
      g.font=peso+' '+tam+'px '+fonte
      g.letterSpacing=espaco+'px'
      const l=g.measureText(nome).width/2+2,a=tam*.53+1.5
      const candidatos=raio?[[x+l+raio,y],[x-l-raio,y],[x,y-a-raio],[x,y+a+raio]]:[[x,y]]
      if(n.anotacao){
        for(const d of [8,16,24,36,48]){
          candidatos.push([x,y-a-d],[x,y+a+d],[x+l+d,y],[x-l-d,y])
        }
      }
      if(n.uf)candidatos.push([x,y-5],[x,y+5],[x-5,y],[x+5,y])
      for(const [cx,ty] of candidatos){
        const caixa=[cx-l,ty-a,cx+l,ty+a]
        if(cx-l<4||ty-a<4||cx+l>w-4||ty+a>h-4)continue
        if(reservas.some(b=>cx+l>b[0]&&ty+a>b[1]&&cx-l<b[2]&&ty-a<b[3]))continue
        reservas.push(caixa)
        if(alvo)rotulos.push({caixa,alvo})
        if(saida){
          saida.push('<text x="'+casas(cx)+'" y="'+casas(ty)+'" font-family="'+fonte+'" font-size="'+tam+'" font-weight="'+peso+'" letter-spacing="'+espaco+'" fill="'+cor+'" stroke="'+halo+'" stroke-width="'+linha+'" paint-order="stroke" opacity="'+alpha+'">'+xml(nome)+'</text>')
        }else{
          g.globalAlpha=alpha; g.fillStyle=cor
          if(linha){g.lineWidth=linha; g.strokeStyle=halo; g.strokeText(nome,cx,ty)}
          g.fillText(nome,cx,ty)
        }
        break
      }
    }
    g.restore()
    return {v,alvos,rotulos}
  }
  function svg(){
    const saida=['<defs><clipPath id="limiteMapa"><rect width="'+w+'" height="'+h+'"/></clipPath></defs><g clip-path="url(#limiteMapa)" fill-rule="evenodd" stroke-linejoin="round" stroke-linecap="round" text-anchor="middle" dominant-baseline="central">']
    compor(saida)
    return saida.join('')+'</g>'
  }

  function localizar(x,y,toque=false){
    if(!cena)return null
    const v=camera(),a=(x-v.x)/v.s,b=(y-v.y)/v.s
    const px=a*cena.v.s+cena.v.x,py=b*cena.v.s+cena.v.y
    for(const {alvo,caixa:[x1,y1,x2,y2]} of cena.rotulos){
      if(px>=x1&&py>=y1&&px<=x2&&py<=y2)return alvo
    }
    ctx.save(); ctx.resetTransform()
    let achado=null
    for(let i=cena.alvos.length-1;i>=0;i--){
      const alvo=cena.alvos[i],{f,s}=alvo
      const tolerancia=((toque?10:4)+(f.ponto?s.tamanho:s.largura/2))/v.s
      if(a<f.x1-tolerancia||a>f.x2+tolerancia||b<f.y1-tolerancia||b>f.y2+tolerancia)continue
      if(f.ponto){
        if(!f.partes.some(([[lon,lat]])=>Math.hypot(lon-a,mer(lat)-b)<tolerancia))continue
      }else if(f.poligono){
        if(!ctx.isPointInPath(f.caminhos[0],a,b,'evenodd'))continue
      }else{
        ctx.lineWidth=tolerancia*2
        if(!f.caminhos.some(p=>ctx.isPointInStroke(p,a,b)))continue
      }
      achado=alvo
      break
    }
    ctx.restore()
    return achado
  }
  function realce(alvo,v,selecionado){
    if(!alvo||!visivel(alvo.k,alvo.item))return
    const {k,item}=alvo,f=formaDe(k,item),s=estilo(k,item),cor=temas[P.tema][9]
    if(f.ponto){
      for(const [p] of f.partes){
        const [x,y]=pixel(p,v)
          const raio=k==='municipios'?Math.max(2,s.tamanho*.25):s.tamanho
          bola(ctx,x,y,raio+6,null,'#fff',4,.85)
          bola(ctx,x,y,raio+6,null,cor,2.5,1)
      }
    }else{
      if(f.poligono)pintar(ctx,v,f,cor,null,0,selecionado?.09:.06)
      const esp=(selecionado?2.5:1.7)+(f.poligono?0:s.largura)
      pintar(ctx,v,f,null,'#fff',esp+2,.85)
      pintar(ctx,v,f,null,cor,esp,.94)
    }
  }
  function escala(v){
    const km=111.195*Math.cos(P.cam.lat*rad)/v.s
    const alvo=km*(w<580?76:104),pot=10**Math.floor(Math.log10(alvo))
    const tamanho=[5,2,1].find(n=>n*pot<=alvo)*pot
    $('regua').style.width=tamanho/km+'px'
    $('distancia').textContent=tamanho<1?fmt(tamanho*1000)+' m':fmt(tamanho)+' km'
    const [lon,lat]=apontador?terra(...apontador,v):[P.cam.lon,P.cam.lat]
    $('coords').textContent=Math.abs(lat).toFixed(3)+'° '+(lat<0?'S':'N')+'  ·  '+Math.abs(lon).toFixed(3)+'° '+(lon<0?'O':'L')
  }
  function previa(v){
    if(rascunho.length){
      const pontos=rascunho.map(p=>pixel(p,v))
      ctx.save(); ctx.beginPath()
      for(const [x,y] of pontos)ctx.lineTo(x,y)
      if(ferramenta==='area'&&pontos.length>=3){
        ctx.closePath(); ctx.fillStyle='#00796b33'; ctx.fill('evenodd')
      }
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=5; ctx.stroke()
      ctx.strokeStyle='#00635a'; ctx.lineWidth=2.5; ctx.setLineDash([7,4]); ctx.stroke()
      ctx.restore()
      for(const [x,y] of pontos)bola(ctx,x,y,4.5,'#00635a','#ffffff',2,1)
    }
    if(teclado){
      bola(ctx,w/2,cy,8,null,'#fff',4,1)
      bola(ctx,w/2,cy,8,null,'#153942',2,1)
      bola(ctx,w/2,cy,2,'#153942','#fff',1,1)
    }
  }
  function exibir(){
    quadro=0
    if(!w||!h)return
    if(refazer||!cena){
      cena=compor()
      refazer=false
    }
    const v=camera(),r=v.s/cena.v.s
    ctx.setTransform(dpr,0,0,dpr,0,0)
    ctx.lineJoin='round'; ctx.lineCap='round'
    ctx.fillStyle=temas[P.tema][0]; ctx.fillRect(0,0,w,h)
    ctx.drawImage(cache,v.x-(cena.v.x+margem)*r,v.y-(cena.v.y+margem)*r,(w+2*margem)*r,(h+2*margem)*r)
    realce(selecao,v,true)
    if(sobre?.item!==selecao?.item)realce(sobre,v,false)
    previa(v); escala(v)
  }
  function agendar(){if(!quadro)quadro=requestAnimationFrame(exibir)}
  function limpar(){
    sobre=null; apontador=null; $('dica').hidden=true
  }
  function draw(){
    limpar(); clearTimeout(repouso); refazer=true; agendar()
  }
  function movendo(){
    limpar(); agendar(); clearTimeout(repouso)
    repouso=setTimeout(draw,130)
  }
  function zoom(fator,x=w/2,y=cy){
    ancorar(terra(x,y),x,y,P.cam.z*fator)
    movendo()
  }
  function home(){
    P.cam=novoProjeto().cam
    draw()
  }
  function focus(k,item){
    const f=formaDe(k,item)
    const alto=mobile()?Math.max(165,h-240):h
    const z=f.ponto?14:Math.min(w*.76/((f.x2-f.x1)*base),alto*.70/((f.y2-f.y1)*base))
    ancorar([(f.x1+f.x2)/2,latDe((f.y1+f.y2)/2)],w/2,mobile()?alto/2+30:cy,z)
    draw()
  }
  function apontar(x,y){
    teclado=false
    apontador=[x,y]
    sobre=ferramenta==='navegar'?localizar(x,y):null
    const dica=$('dica')
    dica.hidden=!sobre
    if(sobre){
      dica.textContent=sobre.s.nome
      dica.style.left=Math.max(6,Math.min(x+15,w-dica.offsetWidth-8))+'px'
      dica.style.top=(y>48?y-dica.offsetHeight-10:y+12)+'px'
    }
    tela.style.cursor=ferramenta!=='navegar'?'crosshair':sobre?'pointer':'grab'
    agendar()
  }
  function pos(e){
    const b=tela.getBoundingClientRect()
    return [e.clientX-b.left,e.clientY-b.top]
  }
  function dedos(){
    const [a,b=a]=toques.values()
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])||1]
  }
  function comecar(arrastando){
    const [x,y,d]=dedos()
    gesto={x,y,d,centro:terra(x,y),z:P.cam.z,arrastando}
  }
  function pressao(e){
    if(e.button!==0)return
    teclado=false
    tela.setPointerCapture(e.pointerId)
    toques.set(e.pointerId,pos(e))
    comecar(toques.size>1)
    limpar(); agendar()
  }
  function mover(e){
    if(!toques.has(e.pointerId)){
      if(!gesto&&e.pointerType==='mouse')apontar(...pos(e))
      return
    }
    toques.set(e.pointerId,pos(e))
    const [x,y,d]=dedos()
    if(!gesto.arrastando&&Math.hypot(x-gesto.x,y-gesto.y)<4)return
    gesto.arrastando=true
    tela.style.cursor='grabbing'
    ancorar(gesto.centro,x,y,gesto.z*d/gesto.d)
    movendo()
  }
  function soltar(e){
    if(!toques.delete(e.pointerId))return
    if(toques.size){comecar(true);return}
    const clicar=!gesto.arrastando&&e.type==='pointerup'
    gesto=null
    tela.style.cursor=ferramenta==='navegar'?'grab':'crosshair'
    if(clicar){
      const [x,y]=pos(e)
      cliqueMapa(...terra(x,y),localizar(x,y,e.pointerType!=='mouse'))
    }else draw()
  }
  function tecla(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const passo=e.shiftKey?16:64
    switch(e.key){
      case 'ArrowLeft': ancorar(terra(w/2-passo,cy),w/2,cy,P.cam.z); movendo(); break
      case 'ArrowRight': ancorar(terra(w/2+passo,cy),w/2,cy,P.cam.z); movendo(); break
      case 'ArrowUp': ancorar(terra(w/2,cy-passo),w/2,cy,P.cam.z); movendo(); break
      case 'ArrowDown': ancorar(terra(w/2,cy+passo),w/2,cy,P.cam.z); movendo(); break
      case '+': case '=': zoom(1.5); break
      case '-': case '_': zoom(1/1.5); break
      case 'Home': case '0': $('inicio').click(); break
      case 'Enter': case ' ': cliqueMapa(P.cam.lon,P.cam.lat,localizar(w/2,cy)); break
      default:return
    }
    teclado=true; e.preventDefault(); agendar()
  }
  function init(){
    tela.style.touchAction='none'
    tela.addEventListener('pointerdown',pressao)
    tela.addEventListener('pointermove',mover)
    for(const evento of ['pointerup','pointercancel','lostpointercapture'])tela.addEventListener(evento,soltar)
    tela.addEventListener('pointerleave',()=>{limpar(); agendar()})
    tela.addEventListener('wheel',e=>{
      e.preventDefault()
      zoom(Math.exp(limite(-e.deltaY*(e.deltaMode?.04:.0018),-.55,.55)),...pos(e))
    },{passive:false})
    tela.addEventListener('keydown',tecla)
    tela.addEventListener('focus',()=>{teclado=tela.matches(':focus-visible'); agendar()})
    tela.addEventListener('blur',()=>{teclado=false; agendar()})
    new ResizeObserver(medirTela).observe(tela)
    medirTela()
  }
  return {init,draw,zoom,home,focus,svg}
})()
