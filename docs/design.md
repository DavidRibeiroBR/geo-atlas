# Desenho do Geo Atlas

O mapa ocupa a janela disponível. No computador, o painel de 302 px reúne as camadas na ordem visual, com a camada de cima na primeira linha. Tanto o nome quanto o olho alternam a visibilidade. Os ajustes abrem a edição de estilo e ordem. A busca fica sempre no cabeçalho. Ao selecionar um item, os dados e a fonte ocupam o espaço do painel lateral. A pessoa pode voltar às camadas pelo menu ou fechar os detalhes.

O verde-petróleo identifica o botão de exportação, as ferramentas em uso e as camadas visíveis. A seleção também muda o contorno da miniatura de tema, o estado acessível do controle e a forma dos olhos. A marca combina um mapa dobrado com um rio. O título usa Georgia e o restante da interface usa Segoe UI com alternativas do sistema. Os desenhos são SVG locais, inclusive as miniaturas de tema. A costa das miniaturas é ilustrativa.

Em telas com até 800 px, a busca ocupa uma segunda linha. O painel abre pelo menu e a legenda começa recolhida. Os detalhes abrem na base da tela e mantêm as ações visíveis durante a rolagem. A barra de zoom fica acima da legenda recolhida e passa para perto da bússola ao abrir a legenda, os detalhes ou as instruções de desenho. A mudança libera o litoral nordestino na visão inicial. No computador, a barra de zoom fica à direita e a escala à esquerda.

## Leitura cartográfica

As cores de área distinguem Norte, Nordeste, Centro-Oeste, Sudeste e Sul. A divisa fina preserva o preenchimento regional. As capitais têm um ponto com centro de cor contrastante. Os rios usam linhas curvas azuis, as rodovias usam linhas angulares e o traço interrompido indica segmentos planejados ou travessias. A legenda acompanha o que estiver ativo. A pessoa pode recolhê-la para observar o mapa em detalhe.

No enquadramento nacional, a leitura começa pelas siglas das UFs. A posição de algumas siglas é ajustada para separar sede e identificação estadual. A densidade acompanha a escala da projeção, em pixels por grau projetado. O motor oferece mais rótulos de capitais a partir de 18, nomes de linhas a partir de 26, limites municipais comuns a partir de 32, nomes completos das UFs acima de 54 e nomes municipais a partir de 65. Alterações da pessoa e resultados específicos podem antecipar o detalhe. Os rótulos disputam espaço por prioridade e as áreas reservadas evitam empilhar nomes.

## Contraste da interface

Razões calculadas a partir dos valores sRGB do CSS, com luminância relativa linearizada e fórmula (L clara + 0,05) / (L escura + 0,05). A coluna secundária usa a cor de apoio sobre o fundo de realce, que também ocorre na busca. O cálculo cobre os pares declarados do painel e dos controles. A legibilidade de rótulos sobre o mapa e o efeito de cores personalizadas precisam de avaliação no HTML integrado.

| Tema | Mar | Terra vizinha | Texto sobre painel | Secundária sobre realce | Texto do botão principal |
| --- | --- | --- | ---: | ---: | ---: |
| Claro | #e0eff3 | #f1efe7 | 14,03 | 5,50 | 6,68 |
| Escuro | #112732 | #233a42 | 13,62 | 6,73 | 9,37 |
| Impressão | #f7fafb | #efeee9 | 17,95 | 7,09 | 13,11 |
| Alto contraste | #06112c | #333b51 | 21,00 | 14,86 | 18,04 |

## Conferência durante a integração

As capturas parciais do Edge feitas pela coordenação com `node scripts/visual.cjs --parcial` mostram a interface clara e escura a 1366 × 768, a consulta do Amazonas, o menu e a seleção de Boa Esperança do Norte a 390 × 844. Identifiquei a interferência do zoom sobre o Nordeste e a falta de margem direita do cabeçalho móvel. Ajustei os dois no CSS. Ainda é preciso repetir a verificação após os ajustes, incluir 1920 × 1080, conferir todos os temas em execução e testar os formulários, o teclado e a experiência de uso no arquivo final. A avaliação independente de Q3, Q4 e Q5 cabe aos avaliadores.
