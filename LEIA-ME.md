# Geo Atlas · Mapa Interativo do Brasil

## Como abrir

Entre na pasta `dist` e dê dois cliques em **index.html**. Se o Windows perguntar como abrir, escolha o Chrome ou o Edge. Para usar em outro computador, basta levar esse HTML. Os dados, as ferramentas e os desenhos da interface estão dentro dele. A abertura funciona sem internet e sem servidor.

## Seu primeiro mapa

1. Digite **São Paulo** no campo de busca. Escolha a linha com “Estado” para ver a UF ou a linha com “Capital” para ver a cidade. Acentos e maiúsculas são opcionais. Também pode buscar **Rio Tietê** ou **BR116**.
2. Na ficha, clique em **Editar estilo**, escolha uma cor e clique em **Aplicar**. O X fecha a ficha. O ícone de casa volta à visão do Brasil e mantém o que foi editado.
3. Clique no olho ao lado de **Rios** para ocultar ou mostrar os traçados. Cada camada tem um botão de ajustes. Use-o para controlar o estilo, a transparência, os nomes e a posição entre as outras camadas.
4. Use a barra sobre o mapa para marcar pontos, linhas, áreas ou textos. Para linhas e áreas, clique nos vértices e depois em **Concluir**. A régua soma as distâncias dos trechos marcados em linha direta sobre a superfície da Terra. Não calcula rotas.
5. Em **Salvar**, dê um nome ao mapa. Em **Abrir**, escolha um mapa salvo. Usar o mesmo nome atualiza o projeto. Para criar uma cópia, use outro nome.
6. Em **Exportar**, escolha a imagem PNG, o desenho vetorial SVG ou o projeto JSON. A imagem leva a vista atual, a legenda e os créditos. O JSON guarda as alterações para continuar editando.

**Guarde um JSON antes de mover ou renomear o HTML, trocar de computador ou limpar o navegador.** Os mapas salvos ficam no armazenamento local do navegador, que pode variar por perfil e endereço do arquivo. Para restaurar, use **Abrir → Importar projeto JSON**.

## Navegar e filtrar

Arraste para deslocar a vista. Use a roda do mouse, dois dedos ou os botões de mais e menos para mudar o zoom. Ao aproximar o mapa, aparecem mais detalhes e nomes. No celular, o menu ao lado de Geo Atlas mostra o painel lateral.

O funil ao lado de **Camadas e filtros** permite escolher região, UF, número da BR e intervalo de habitantes por município. Os filtros de população usam o Censo 2022. A busca reativa a camada do resultado e pode remover filtros que o esconderiam. A lista de fontes está no rodapé do painel.

Use Tab e Shift+Tab para percorrer os controles. Pressione / para ir à busca e use as setas e Enter para escolher um resultado. Com o mapa em foco, as setas deslocam a câmera, Shift reduz o passo de movimento, + e − ajustam o zoom, Home retorna ao Brasil e Enter ou espaço marca a posição central. Escape cancela a ferramenta ou fecha o painel. Ctrl+Z desfaz uma edição e Ctrl+Y refaz.

## Como usar sua planilha

Escolha **Importar dados**, selecione o arquivo e clique em **Importar**. A pasta [exemplos](exemplos/) tem dados fictícios para praticar. A planilha deve ser salva como CSV em UTF-8, com títulos de coluna na primeira linha.

|O que deseja mostrar|Colunas do CSV|Exemplo de linha|
|---|---|---|
|Pontos no mapa|nome,latitude,longitude|Mirante,-15.775,-47.866|
|Estados por valor|uf,valor|SP,42|
|Municípios por valor|codigo_ibge,valor|3550308,23|

Use o código IBGE de sete dígitos para evitar confusão entre municípios de mesmo nome. Se usar vírgula decimal nos números, separe as colunas por ponto e vírgula. Cada área pode ter um valor por planilha. A legenda mostra até cinco faixas e a nova classificação substitui a anterior. Também é possível importar pontos, linhas e áreas de um GeoJSON. Nesse formato a longitude vem antes da latitude. Para guardar um texto adicional, use a propriedade `nota`.

O importador aceita até 6.000 itens e 100.000 coordenadas de desenhos, com latitudes entre −85 e 85 graus. O limite de arquivo é de 8 MB para CSV ou GeoJSON e 16 MB para o projeto JSON. Você pode desfazer uma importação de dados. Salve o mapa atual antes de abrir outro projeto.

## Limitações das fontes

- Os limites do IBGE são simplificados. As 52 sedes fora do desenho estadual têm uma observação na ficha e estão listadas no [relatório de dados](dados/relatorio.md). O cadastro inclui Brasília e Fernando de Noronha. Boa Esperança do Norte aparece como ponto e não tem dado do Censo 2022.
- Os rios vêm da edição histórica BHO 2013 da ANA. Há cursos que atravessam países vizinhos. A extensão pode incluir o trecho fora do Brasil.
- As BRs seguem os eixos principais do SNV 202607A do DNIT. Linhas tracejadas identificam trechos planejados ou travessias. A extensão cadastrada inclui esses trechos. O mapa não informa as condições atuais de circulação.
- As imagens exportadas preservam a escala da vista. Use o JSON para guardar alterações que estejam fora dela. Ao trocar a resolução da tela, o número de nomes exibidos pode mudar para evitar sobreposição.

## Como atualizar os dados

Esta parte é para quem mantém o projeto. Para consultar o mapa, basta o HTML. A montagem usa Node.js 26, curl e tar do Windows. Os comandos devem ser executados no PowerShell na pasta do projeto.

- Para montar outra cópia sem baixar nada, rode `node scripts/build.mjs`. O arquivo de origem já preparado é `dados/atlas.json`.
- Para repor as fontes ausentes no cache, rode `node scripts/baixar.mjs`. Confira a cópia original com `node scripts/manifesto.mjs`. Para renovar todas as consultas use `node scripts/baixar.mjs tudo`.
- A edição da ANA e a do DNIT são fixas. Para trocar a edição, atualize o endereço, o nome dos arquivos e as regras de leitura nos scripts baixar.mjs e dados.mjs. Confira campos, quantidade de itens, identificadores e licença antes de passar adiante. As URLs e versões estão em [fontes e ferramentas](docs/ferramentas.md).
- Rode `node scripts/dados.mjs` e confira o relatório atualizado. Se as fontes mudaram, repita a auditoria e registre as novas referências com `node scripts/manifesto.mjs --registrar`. Rode novamente `node scripts/build.mjs` e os testes. Preserve a versão anterior até conferir os resultados.

## Como acrescentar uma camada permanente

Para acrescentar dados apenas ao seu mapa, use **Importar dados**. Para incluir outra camada na cópia distribuída, consulte o [contrato de integração](docs/integracao.md).

1. Acrescente a origem ao script de download e ao manifesto. Gere uma lista de objetos no script de dados, cada um com código único, nome e geometria GeoJSON em longitude e latitude. Documente a autoria, a data e a licença em fontes.
2. Registre a chave em KEYS e o estilo inicial em padroes de src/base.js. Atualize o índice de busca, a legenda e os filtros que se aplicam aos novos itens.
3. Defina como desenhar e selecionar os objetos em src/mapa/mapa.js. Atualize ficha, créditos e controles em src/app.js. Confira a validação de projetos em src/personalizacao/editor.js e trate a migração dos projetos salvos em versões anteriores.
4. Atualize os testes e reconstrua os dados e o HTML. Antes de distribuir a nova versão, confira o tamanho e teste em ambos os navegadores com a página desconectada.
