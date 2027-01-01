# Conferência independente das bases

Em 27/12/2026, o auditor comparou o arquivo de 6.923.682 bytes com as bases brutas identificadas pelo [manifesto](../dados/manifesto.json). SHA-256 do atlas conferido `6deab2394b237e7203213be45283f4851f6b15540a2e01b4a530addbae7e4642`. A equipe mantém [as tabelas de distribuição, extensões e exceções](../dados/relatorio.md) separadas da avaliação.

|Critério|Fase 4|Evidência do confronto|
|---|---|---|
|D1|PASSOU|27 UFs com todos os atributos e geometria iguais às fontes. A soma resultou em 203.080.756 habitantes e 8.510.417,774 km².|
|D2|PASSOU|O teste de paridade nos anéis das UFs encontrou todas as capitais dentro da UF, com as 27 posições originais do CSV.|
|D3|PASSOU|5.571 códigos únicos. As 52 sedes fora da malha de UF têm notas, 51 com distância e uma sobre Fernando de Noronha. Só 5101837 está sem censo e sem polígono. A busca será testada no aplicativo.|
|D4|PASSOU|21 rios conferidos pelos índices e registros SHX, SHP e DBF. Há 4.827 partes e 28.422 vértices mantidos na ordem da ANA com precisão de cinco casas decimais. O Tietê reúne os três registros, com 178 partes.|
|D5|PASSOU|Nos 16 eixos solicitados, 2.616 partes e 26.810 vértices conferidos. O maior desvio por haversine foi 2,65%, BR-174. Os 167 eixos estão conectados com 7.087 códigos distintos do tipo B incluindo planejadas e travessias. Fora do grupo obrigatório, as 11 exceções acima de 10% têm notas vinculadas aos segmentos com a maior diferença.|
|D6|PASSOU|20 de 20 da amostra sorteada antes da integração conferem com os registros de origem.|
|D7|PASSOU|Sete registros com origem, licença e data. Licença MIT das sedes preservada na íntegra. A exibição no programa será testada novamente.|

## Sorteio antes da geração

O auditor usou Node 26.13.1 com semente 20261227 e a recorrência de 32 bits `s = (Math.imul(s,1664525)+1013904223)>>>0`. Em cada lista ordenada por Array.sort, retirou o elemento de índice `Math.floor(s/4294967296 * tamanho)`. A ordem das listas e as cotas foram regiões (3 nomes), UFs (3 códigos), capitais (3 códigos), demais municípios (3 códigos), rios de D4 (4 nomes sem o prefixo Rio) e BRs de D5 (4 números de três dígitos).

- Norte, Sul e Nordeste.
- Espírito Santo, Alagoas e Amapá.
- Maceió, Curitiba e São Luís.
- Umburatiba, São João da Varjota e Iconha.
- Tocantins, Tapajós, Parnaíba e Paraná.
- BR-381, BR-116, BR-319 e BR-101.
