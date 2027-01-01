# Equipe

|Papel|Motivo|Responsabilidade|
|---|---|---|
|pesquisador|Comparar as fontes antes de adotá-las|docs/ferramentas.md|
|arquiteto|Provar o funcionamento sem servidor|docs/arquitetura.md e prototipo/|
|engenheiro-dados|Obter, normalizar, simplificar e empacotar as bases|dados/, scripts/|
|designer-cartografico|Definir a interface responsiva e a hierarquia cartográfica|docs/design.md, src/estilos/|
|dev-mapa|Implementar navegação, exploração, camadas, filtros, legenda e medição|src/mapa/|
|dev-personalizacao|Implementar estilos, anotações, histórico, arquivos e persistência|src/personalizacao/|
|auditor-dados|Conferir a entrega com as bases de origem|Tabela de critério, resultado e evidência, amostra e exceções.|
|testador|Testar a versão local em navegadores reais e medir desempenho|testes/|
|revisor-codigo|Revisar correção, segurança e manutenção|Tabela de resultado, evidência, gravidade e passos de reprodução.|
|usuario-critico|Usar a interface sem ler o código ou os outros relatórios|Tabela de tarefas com provas e notas de clareza, beleza, facilidade, legibilidade, rapidez e utilidade com justificativa.|

As dependências, os critérios e os pontos de verificação estão no [plano](estado.md). A integração do HTML e a ligação entre módulos são atribuições da coordenação. Cada perfil tem área exclusiva, exceto as revisões independentes, que são de leitura.
## Entregas por papel

- Pesquisador identificou bases federais com identificação de partes e licenças. Arquiteto entregou a prova de 27 cliques offline com captura e o contrato.
- Engenheiro processou 38 respostas públicas e gerou o atlas, o catálogo de metadados e o relatório de exceções. Auditor confrontou o resultado com as fontes brutas e uma amostra independente.
- Designer entregou o layout, a identidade visual, as amostras de temas e os estilos responsivos. Desenvolvedor do mapa entregou projeção Mercator, caminhos vetoriais reutilizados no SVG, navegação, rótulos, escala e seleção.
- Desenvolvedor de personalização ligou as cores, o armazenamento local e as exportações ao projeto. A coordenação integrou estado, busca, painel, histórico, filtros, legenda e eventos da barra de ferramentas, além de automatizar a montagem do arquivo.
- Testador comprovou o primeiro fluxo integrado no Edge, incluindo 149.028 pixels na cor escolhida antes e depois da reabertura e a saída PNG. A comparação da cor foi feita após fechar a ficha, para remover a sobreposição do realce visual de seleção.
- O usuário crítico da primeira integração comprovou o fluxo com Salvador e Bahia. A sugestão de incluir cores individuais na legenda foi incorporada.
- A revisão preliminar encontrou riscos de perda do nome de uma cópia e de perda da cor anterior à importação. A coordenação ajustou a integração e o editor e confirmou a correção em [teste reproduzível](../scripts/regressao.cjs).
- Após a interrupção da sessão, o Codex retomou os mesmos papéis em novos contextos independentes. O auditor repetiu a comparação com o JSON embutido, e o testador complementou a bateria com a verificação funcional e de arquivos. O código de testes está em testes/ e a coordenação mantém as provas em docs/provas/.
