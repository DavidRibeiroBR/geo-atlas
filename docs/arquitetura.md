# Arquitetura do Mapa Interativo

## Prova da fase 2

O [protótipo](../prototipo/index.html) funciona em uma única página local. O gerador lê a malha de UFs do IBGE em `dados/bruto/uf.json` e associa os códigos das 27 unidades a nomes, siglas e âncoras internas para os rótulos. As âncoras têm finalidade gráfica. Para o aplicativo, as coordenadas das cidades virão das bases geográficas, assim como os indicadores e os nomes oficiais.

O teste usa Playwright com um perfil temporário, contexto offline antes da navegação e URL `file://`. Reproduz a abertura do HTML local sem servidor. O teste verifica que o navegador informa estar desconectado, clica nas coordenadas de cada uma das 27 siglas e compara sigla e código com o resultado exibido. Também detecta erros da página e acessos externos. A captura mostra o Amazonas selecionado via controle nativo.

```powershell
node prototipo/gerar.mjs
$env:NODE_PATH="$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
node prototipo/provar.cjs
```

Na máquina usada, o isolamento do terminal encerrou o Edge na primeira tentativa de inicialização. O teste foi executado com autorização para abrir o navegador sem janela fora desse isolamento. Em outra máquina com Playwright disponível no projeto, a linha que define `NODE_PATH` é dispensável.

|Verificação em 27/12/2026|Observação no protótipo|
|---|---|
|Origem e cliques|27 polígonos ou multipolígonos do IBGE, 27 seleções corretas|
|Abertura|Edge 159.0.4402.78, Playwright 1.62.1, resolução 1366 × 768, zero acessos externos e zero erros da página|
|Tamanho e resposta|102.948 bytes e 530 ms entre iniciar a navegação e verificar o resultado do primeiro clique, com navegador já aberto|

![Mapa do Brasil com o Amazonas selecionado](../prototipo/prova.png)

A prova cobre a viabilidade da tecnologia. D1 ainda exige a auditoria dos atributos completos. F1 e Q1 requerem nova verificação da entrega integrada, incluindo o Chrome.

## Contrato de dados

Os scripts de preparação geram um objeto JSON compacto `D`. As geometrias usam os tipos e a ordem de coordenadas de GeoJSON, sempre longitude e latitude em graus. Os identificadores são textos. Campos numéricos contêm números sem formatação. A ausência de valor é representada por `null`.

|Chave|Conteúdo|
|---|---|
|`D.estados`|Lista de objetos com id IBGE, nome, sigla, regiao, capital como nome, area em km², pop do Censo 2022, geometry poligonal. lon e lat opcionais servem como âncoras.|
|`D.municipios`|Lista de objetos com id IBGE, nome, uf como sigla, capital booleana, pop, lat, lon e geometry poligonal quando disponível. Boa Esperança do Norte fica como ponto, sem valor censitário.|
|`D.rios` e `D.rodovias`|Listas de objetos com id, nome e geometry linear. Preservar os trechos separados para evitar linhas artificiais sobre lacunas. Usar BR e três algarismos nas buscas normalizadas.|
|`D.fontes`|Objeto indexado por camada. A interface apresenta a fonte, a data de referência ou consulta claramente identificada e a licença. Vincular também as fontes de população e das coordenadas das capitais.|

As regiões podem ser agrupadas pelo campo regiao das UFs. As capitais são uma seleção da base de municípios. O programa guarda os estilos dos itens por camada e identificador, evitando conflitos de nomes repetidos ou de homônimos em estados distintos.

## Responsabilidades e montagem

|Responsável|Área|Entrega para integração|
|---|---|---|
|Arquiteto|prototipo/ e este documento|Prova de tecnologia e contrato|
|Engenheiro de dados|dados/ e scripts/|Cache das fontes, transformações reproduzíveis e montagem por Node.js|
|Designer cartográfico|src/estilos/|Estilos dos controles, temas, hierarquia e leiautes adaptáveis|
|Desenvolvedor do mapa|src/mapa/|Projeção, interação, renderização, consulta e navegação|
|Desenvolvedor de personalização|src/personalizacao/|Estilos de camadas e itens, histórico, desenho, persistência, importação e exportação|
|Testador|testes/|Automação sobre o arquivo local, medições e provas|
|Coordenador|dist/ e integração|HTML gerado, documentação de acompanhamento e versão para avaliação|

O gerador inclui o CSS, o DOM inicial, o JSON e os scripts clássicos na mesma página. O texto JSON embutido em `script type="application/json"` deve escapar o caractere `<` como `\u003c` antes da inclusão. A aplicação inicia após o DOM e lê o conteúdo com `JSON.parse`. Não há consultas a arquivos vizinhos durante a abertura. A geração e a automação de testes são as únicas etapas que pressupõem ambiente de desenvolvimento.

## Desenho e interação

Canvas 2D e Path2D permitem construir cada traçado uma vez, em coordenadas projetadas. A projeção da prova é Mercator esférica. A câmera transforma o plano em pixels, preservando a proporção. Aplicar a transformação inversa ao ponto do cursor antes de testar o interior do caminho. A regra de preenchimento par-ímpar preserva buracos e ilhas. Para linhas, ampliar a tolerância de toque sem alterar a largura exibida. Calcular distâncias entre coordenadas geográficas, pois distâncias em pixels variam com a latitude e o zoom.

Para as demais camadas, descartar primeiro os objetos fora do retângulo visível. Ajustar a densidade de nomes pelo zoom e reservar retângulos para impedir sobreposição. Consolidar alterações visuais no próximo quadro do navegador. Durante o movimento, uma cópia da vista anterior pode acompanhar a câmera até o novo desenho detalhado. A decisão de desempenho depende das medições de Q2.

Manter os dados de origem separados das alterações do usuário. A câmera, os filtros, a ordem de camadas, os estilos e as feições criadas ou importadas formam o projeto serializável. Carregar arquivos em memória temporária e validar o conteúdo antes de substituir o estado. Inserir textos de terceiros como texto literal no DOM e escapar caracteres XML no SVG. Exportar a vista com legenda e fonte, preservando o arquivo JSON como cópia portável entre navegadores ou locais de armazenamento.
