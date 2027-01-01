# Avaliação do Geo Atlas

## Provas anteriores às rodadas

O [protótipo](arquitetura.md) comprovou a abertura local. A [auditoria da base](auditoria.md) comparou a geometria e os atributos com os arquivos de origem. No primeiro fluxo do editor, o [teste da fase 5](../testes/fatia.json) conferiu a cor de São Paulo em 149.028 pixels antes e após reabrir. No teste de uso, a pessoa avaliadora pesquisou Salvador e Bahia, consultou as fichas, destacou a Bahia e salvou “Destacar Bahia”. Reabriu a imagem de 2.276 × 1.852 pixels com a cor editada e os créditos. A observação sobre a ausência do destaque na legenda levou à inclusão das cores individuais na tela e nas imagens.

Na revisão preliminar, dois problemas de gravidade média foram reproduzidos. Salvar uma cópia e desfazer uma edição trocava o nome do mapa pelo anterior. O histórico agora preserva o nome vigente. Colorir uma UF, importar uma classificação e remover a escala perdia a primeira cor. O editor agora guarda a cor anterior, explica o que ocorrerá ao editar um valor classificado e restaura o ajuste ao remover a classificação. O leitor de dados confere o tamanho e o fim do cabeçalho DBF antes de percorrê-lo. O gerador valida o tamanho antes da gravação.

Houve testes interrompidos com pouca memória livre e instâncias de navegador em paralelo. Em uma tentativa do HTML c87081e4e315 o Chrome excedeu 4,2 s. Um teste também consultou a escala antes do primeiro desenho. O programa passou a sinalizar prontidão após o primeiro quadro. As medições seguintes usam apenas um navegador de teste por vez e uma cópia do mesmo Chrome for Testing em disco local temporário. O cronômetro vai do início da navegação por arquivo até a resposta do zoom, com o navegador iniciado.

## Rodada 1

Versão de 7.026.420 bytes com SHA-256 `1f07aa42c3d54c935870cde2fae20cde2a5276b81e4c64e09cc57f70d3432015`. Reprovada por Q3. Os dados do teste estão nos relatórios de [abertura](provas/bateria-1f07aa42c3d5-F1-Q1.json) e [qualidade](provas/bateria-1f07aa42c3d5-Q2-Q3-Q4.json).

|Critério|Resultado|Prova e correção|
|---|---|---|
|F1 e Q1|PASSOU|Edge 159.0.4402.78 em 1.865 ms e Chrome 159.0.8154.112 em 1.161 ms. Contexto offline antes da abertura, sem erros e sem chamadas externas.|
|Q2|PASSOU|59,61 fps ao arrastar e 59,58 fps em zoom com as sete camadas ativas a 1366 × 768. A medição conta quadros efetivamente desenhados com transformação alterada.|
|Q3|FALHOU|O menu de camadas excedia a largura em três pixels nas três telas. A altura da marca era insuficiente em 1366 × 768 e 1920 × 1080. A correção retira a margem negativa e aumenta a altura de linha do título.|
|Q4|PASSOU|Controles acessíveis pelo teclado. Menor relação entre as amostras de texto e fundo de 4,5568 para 1.|
|D1 a D7|PASSOU|O auditor extraiu 6.923.682 bytes do HTML, idênticos ao [arquivo da auditoria](auditoria.md). Conferiu a busca em 5.571 códigos e nomes, a paridade de 27 capitais, as 4.827 partes dos rios, as 2.616 partes das 16 BRs e repetiu o sorteio de 20 registros. A rotina de fontes incluiu sete créditos e a licença MIT. A prova de exibição em navegador integra a verificação da coordenação.|
|Q6|FALHOU|Dois achados médios, sem falha grave. A consulta por código de capital não dava acesso à classificação do município. Ao mudar a cor do único item de uma classificação, a legenda ainda mostrava a faixa vazia. Corrigir na busca e nas fichas e remover as faixas sem valores no editor e na abertura de projetos.|

O [teste de regressão](provas/regressao-1f07aa42.json) repetiu os cenários da revisão preliminar. O nome “Cópia” permaneceu ao desfazer e refazer. A cor vermelha de São Paulo foi recuperada após classificar os estados, salvar, reabrir e remover a classificação.
### Uso da rodada 1

**Q5 passou.** A avaliação independente abriu a ficha de Ribeirão Preto (3543402), pintou Mato Grosso de rosa, ocultou os rios, criou “Marco de campo”, importou três pontos do CSV e abriu o [PNG exportado](provas/uso-1f07aa42.png), com 428.002 bytes, legenda e créditos.

|Item|Nota|O que faltou para 10|
|---|---:|---|
|Clareza|9|Identificar também com palavras as ferramentas de desenho.|
|Beleza|9|Repetir os símbolos circulares na legenda exportada.|
|Facilidade|9|Manter a importação acessível com a ficha aberta.|
|Legibilidade|8|Explicar o marcador cinza de Boa Esperança do Norte, que afastava a sigla de MT.|
|Rapidez|9|Reduzir o tempo até a primeira captura completa.|
|Utilidade|9|Oferecer escala e orientação na imagem exportada.|

Ajustes para a rodada seguinte incluem reduzir o raio da sede sem malha e identificá-la na legenda, usar símbolos circulares no rodapé exportado e buscar outra posição para textos desenhados sobre pontos.
