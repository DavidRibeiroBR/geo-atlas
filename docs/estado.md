# Estado do Mapa Interativo

Fase 7 — avaliação em andamento. O registro da rodada 1 está em [avaliação](avaliacao.md). Foi necessário corrigir o layout e a consulta de valores municipais em capitais, ajustar a legenda e preservar textos desenhados perto de marcadores. Repetir a bateria e os pareceres após a montagem seguinte.

## Plano e rastreabilidade

|Fase|Responsável e tarefa|Depende de|Conferência|
|---|---|---|---|
|2|Pesquisador compara fontes e ferramentas. Arquiteto monta o protótipo.|Plano|F1 e Q1 preliminares, 27 UFs com seleção offline|
|3|Coordenador distribui módulos e documenta contratos|Protótipo|Um responsável por pasta e artefato|
|4|Engenheiro integra UFs, capitais e municípios|Fontes e contrato|Auditor verifica D1, D2, D3 e exceções|
|4|Engenheiro recorta e identifica hidrografia e malha federal|Fontes e contrato|Auditor verifica D4 e D5, comprimentos e interrupções|
|4|Engenheiro documenta origem, versão e licenças|Dados completos|Auditor sorteia 20 itens e confere D6 e D7|
|5|Desenvolvedores integram busca, painel, estilo, persistência e PNG|D1–D7|Testador e usuário crítico validam o fluxo em navegador local|
|6|Desenvolvedor de mapa implementa navegação, pesquisa, filtros, escala, legenda, medidas e camadas|Fatia aprovada|F2, F3, Q1, Q2|
|6|Desenvolvedor de personalização implementa temas, estilos, desenho, importação, histórico e exportação|Fatia aprovada|F2, F4, F5, F6 e F7|
|6|Designer adapta hierarquia, controles e layouts|Fatia aprovada|Q3, Q4 e Q5|
|7|Testador executa bateria nos dois navegadores e mede tempos, tamanhos, contraste e telas|HTML integrado|F1 a F7 e Q1 a Q4 no mesmo arquivo|
|7|Auditor, usuário crítico e revisor independentes|HTML integrado|D1–D7, Q5 com seis notas e Q6 com severidade e reprodução|
|7|Coordenador repete ao menos três verificações sorteadas, registra falhas e acompanha correções|Quatro avaliações|Até seis rodadas completas, sem aceitar itens não testados|
|8|Coordenador documenta uso, atualização, equipe, provas e captura|Todos os critérios aprovados|HTML único em dist, LEIA-ME e relatórios|
