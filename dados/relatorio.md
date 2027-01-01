# Conferência de preparação dos dados

Reproduza da raiz do projeto com `node scripts/baixar.mjs` e, em seguida, `node scripts/dados.mjs`. O primeiro comando reaproveita o cache. Para renovar os arquivos públicos antes de gerar a base, use `node scripts/baixar.mjs tudo`. A edição do SNV está fixada no endereço e nos nomes de arquivo. A edição da BHO também está fixada. O pacote `dados/atlas.json` tem 6.923.682 bytes.

## D1 e D2 · Estados e capitais

O código de cada UF liga área, contorno, nome, sigla, região e população. São 27 UFs, 8.510.417,774 km² e 203.080.756 habitantes pelo Censo 2022. As 27 capitais passaram no teste de cruzamentos do ponto de sede com os anéis da própria UF, incluindo ilhas. Os rótulos de UF têm âncoras gráficas próprias.

## D3 · Localidades e exceções

Há 5.571 identificadores, nomes e pontos de sede, 5.570 contornos municipais e 5.570 populações. O cadastro inclui Brasília e Fernando de Noronha. Boa Esperança do Norte (MT, 5101837) ficou com coordenadas e sem contorno ou número censitário. A busca da aplicação será testada separadamente.

Preservamos as coordenadas da lista de sedes e a UF do cadastro do IBGE. Os contornos em qualidade mínima arredondam divisas e a costa, em escalas distintas nas duas malhas. A tabela contém todas as 52 sedes externas à malha da UF, a distância aproximada em km até a borda mais próxima e a comparação com a malha municipal. Em Fernando de Noronha a malha estadual omite o arquipélago. Nas outras sedes externas às duas malhas, a generalização ou diferença de posição da sede pode explicar a discrepância. Só uma referência mais detalhada distinguiria as causas.

|Código|Sede|UF|km|Comparação|
|---|---|---|---:|---|
|1507904|Soure|PA|0,07|Dentro da malha municipal, fora da estadual|
|2100832|Apicum-Açu|MA|3,12|Ponto próximo da borda generalizada|
|2109452|Raposa|MA|0,50|Dentro da malha municipal, fora da estadual|
|2110906|São Francisco do Maranhão|MA|0,44|Dentro da malha municipal, fora da estadual|
|2111532|São Pedro da Água Branca|MA|0,84|Ponto próximo da borda generalizada|
|2205953|Marcolândia|PI|0,21|Ponto próximo da borda generalizada|
|2307254|Jijoca de Jericoacoara|CE|3,01|Ponto próximo da borda generalizada|
|2310209|Paracuru|CE|0,78|Dentro da malha municipal, fora da estadual|
|2401404|Baía Formosa|RN|0,70|Dentro da malha municipal, fora da estadual|
|2403400|Equador|RN|2,01|Dentro da malha municipal, fora da estadual|
|2404101|Galinhos|RN|0,80|Dentro da malha municipal, fora da estadual|
|2405900|João Dias|RN|0,72|Dentro da malha municipal, fora da estadual|
|2414209|Tibau do Sul|RN|0,23|Ponto próximo da borda generalizada|
|2501401|Baía da Traição|PB|0,17|Dentro da malha municipal, fora da estadual|
|2502201|Bom Jesus|PB|0,11|Dentro da malha municipal, fora da estadual|
|2503209|Cabedelo|PB|4,21|Ponto próximo da borda generalizada|
|2508604|Lucena|PB|1,52|Dentro da malha municipal, fora da estadual|
|2511905|Pitimbu|PB|0,31|Dentro da malha municipal, fora da estadual|
|2514701|São José do Sabugi|PB|0,48|Ponto próximo da borda generalizada|
|2517001|Umbuzeiro|PB|0,29|Dentro da malha municipal, fora da estadual|
|2605459|Fernando de Noronha|PE|491,89|Arquipélago|
|2607604|Ilha de Itamaracá|PE|1,81|Dentro da malha municipal, fora da estadual|
|2607653|Itambé|PE|0,23|Dentro da malha municipal, fora da estadual|
|2612802|Santa Terezinha|PE|1,87|Dentro da malha municipal, fora da estadual|
|2707107|Piranhas|AL|0,28|Dentro da malha municipal, fora da estadual|
|2800704|Brejo Grande|SE|1,24|Dentro da malha municipal, fora da estadual|
|2900207|Abaré|BA|0,46|Dentro da malha municipal, fora da estadual|
|2914901|Itacaré|BA|0,19|Dentro da malha municipal, fora da estadual|
|3109808|Cachoeira Dourada|MG|2,02|Dentro da malha municipal, fora da estadual|
|3136959|Juvenília|MG|0,40|Ponto próximo da borda generalizada|
|3140555|Mata Verde|MG|0,50|Dentro da malha municipal, fora da estadual|
|3165404|Sapucaí-Mirim|MG|2,07|Dentro da malha municipal, fora da estadual|
|3200805|Baixo Guandu|ES|1,40|Dentro da malha municipal, fora da estadual|
|3300233|Armação dos Búzios|RJ|9,00|Ponto próximo da borda generalizada|
|3300258|Arraial do Cabo|RJ|5,04|Ponto próximo da borda generalizada|
|3541000|Praia Grande|SP|0,12|Dentro da malha municipal, fora da estadual|
|4100202|Adrianópolis|PR|1,81|Ponto próximo da borda generalizada|
|4122305|Rio Negro|PR|0,05|Dentro da malha municipal, fora da estadual|
|4124400|Santo Antônio do Sudoeste|PR|0,49|Dentro da malha municipal, fora da estadual|
|4205704|Garopaba|SC|0,81|Dentro da malha municipal, fora da estadual|
|4206009|Governador Celso Ramos|SC|3,02|Ponto próximo da borda generalizada|
|4207304|Imbituba|SC|0,45|Dentro da malha municipal, fora da estadual|
|4211876|Paial|SC|1,00|Dentro da malha municipal, fora da estadual|
|4212502|Penha|SC|0,98|Ponto próximo da borda generalizada|
|4216909|São Lourenço do Oeste|SC|0,15|Dentro da malha municipal, fora da estadual|
|4310504|Iraí|RS|0,65|Dentro da malha municipal, fora da estadual|
|4315602|Rio Grande|RS|0,02|Ponto próximo da borda generalizada|
|5100300|Alto Araguaia|MT|0,15|Dentro da malha municipal, fora da estadual|
|5107859|São Félix do Araguaia|MT|1,07|Dentro da malha municipal, fora da estadual|
|5203104|Baliza|GO|1,20|Dentro da malha municipal, fora da estadual|
|5212253|Lagoa Santa|GO|0,28|Dentro da malha municipal, fora da estadual|
|5219753|Santo Antônio do Descoberto|GO|2,35|Ponto próximo da borda generalizada|

## D4 · Cursos de água

A BHO conserva linhas multipartes, inclusive fora do Brasil. Usamos o identificador e a localização do curso para distinguir homônimos, como o Negro do Amazonas e o Grande entre Minas Gerais e São Paulo. O Tietê une três registros do mesmo rio, inclusive o trecho de ligação escrito Rio Tiete (52709). As extensões são as do atributo NUCOMPRIO. A simplificação de Douglas–Peucker usa 0,00055 grau e cinco casas decimais nas coordenadas. As linhas não servem à navegação.

O filtro de UF inclui trechos de divisa. Cruzamos todos os vértices com as malhas estaduais do IBGE. O Rio Negro tem 795 ocorrências em AM e 19 em RR. A [Lei estadual 100/1995 de Roraima, art. 2º](https://al.rr.leg.br/wp-content/uploads/2019/02/Lei-Ordinaria-No.-100-de-17.10.95.pdf#page=2) descreve a divisa de Rorainópolis pela margem esquerda do Negro até a foz do Branco. Este último foi associado a AM pela foz na divisa, também registrada pelo [Serviço Geológico do Brasil](https://rigeo.sgb.gov.br/jspui/bitstream/doc/22571/1/relatorio_SAH_bacia_riobranco.pdf#page=13). O único vértice em MS de cada um dos rios Grande e Tietê, junto ao Paraná, foi tratado como contato pontual no traçado simplificado. Vértices repetidos em junções contam a cada ocorrência. A densidade varia por trecho.

|Curso|IDRIO da ANA|UFs relacionadas|km|Partes|Vértices por UF|
|---|---|---|---:|---:|---|
|Rio Amazonas|46619|AM, PA, AP|1.429,7|67|AM 172, PA 244, AP 41|
|Rio Solimões|52202|AM|1.514,7|70|AM 616|
|Rio Negro|50455|AM, RR|1.347,5|166|AM 795, RR 19|
|Rio Madeira|49913|RO, AM|1.426,0|100|RO 336, AM 428|
|Rio Tapajós|52589|AM, PA|807,3|137|AM 40, PA 360|
|Rio Xingu|53228|MT, PA|1.892,5|295|PA 946, MT 455|
|Rio Tocantins|52760|GO, TO, MA, PA|1.894,4|399|PA 198, TO 962, MA 294, GO 150|
|Rio Araguaia|46747|GO, MT, TO, PA|2.000,0|239|PA 211, TO 291, MT 478, GO 575|
|Rio São Francisco|52336|MG, BA, PE, AL, SE|2.696,5|425|PE 352, AL 133, SE 147, BA 886, MG 1369|
|Rio Parnaíba|50855|MA, PI|1.369,2|384|MA 901, PI 1116|
|Rio Paraná|50765|SP, MS, PR|2.463,8|166|SP 159, PR 82, MS 151|
|Rio Paranaíba|50760|MG, GO, MS|997,4|154|MG 879, MS 35, GO 259|
|Rio Grande|48910|MG, SP|1.286,4|240|MG 1046, SP 234, MS 1|
|Rio Tietê|52710, 52709, 52711|SP|959,0|178|SP 1014, MS 1|
|Rio Paranapanema|50756|SP, PR|833,0|127|SP 739, PR 229|
|Rio Iguaçu|49107|PR, SC|1.010,6|126|PR 1044, SC 85|
|Rio Uruguai|52997|SC, RS|1.667,0|188|SC 311, RS 577|
|Rio Paraguai|50738|MT, MS|2.445,7|167|MS 717, MT 1362|
|Rio Doce|48516|MG, ES|577,3|551|MG 1210, ES 314|
|Rio Jequitinhonha|49609|MG, BA|941,4|155|BA 139, MG 998|
|Rio Paraíba do Sul|50791|SP, RJ, MG|872,7|493|MG 73, RJ 977, SP 931|
|Rio Purus|51639|AC, AM|2.906,6|165|AC 517, AM 2128|
|Rio Juruá|49704|AC, AM|2.942,9|192|AC 634, AM 2478|
|Rio Japurá|49540|AM|706,9|56|AM 289|
|Rio Içá|49387|AM|280,1|22|AM 213|
|Rio Jari|49556|AP, PA|837,9|95|PA 379, AP 405|
|Rio Trombetas|52816|PA|522,1|98|PA 496|
|Rio Branco|47323|RR, AM|568,1|72|AM 1, RR 411|
|Rio Guaporé|48984|MT, RO|1.283,9|119|RO 474, MT 495|
|Rio Juruena|49697|MT, AM|1.080,4|191|AM 73, MT 959|
|Rio Ivaí|49382|PR|642,0|94|PR 915|
|Rio Cuiabá|48365|MT|672,3|54|MT 1034|
|Rio Pelotas|51090|RS, SC|388,6|40|SC 367, RS 229|
|Rio Jacuí|49487|RS|628,5|77|RS 757|
|Rio Acre|46514|AC, AM|821,4|82|AC 826, AM 172|
|Rio Tibagi|52705|PR|520,0|68|PR 689|
|Rio Paraguaçu|50744|BA|520,6|62|BA 561|
|Rio das Velhas|53061|MG|693,3|110|MG 1071|
|Rio Mearim|50189|MA|914,6|134|MA 1733|
|Rio Mucuri|50368|MG, BA|351,5|27|BA 160, MG 371|
|Rio Jaguaribe|49504|CE|583,4|351|CE 1184|
|Rio Paraíba|50789|PB|361,0|206|PB 774|
|Rio Itapecuru|49302|MA|535,5|138|MA 821|
|Rio Miranda|50251|MS|539,7|51|MS 937|
|Rio Araguari|46749|AP|569,3|59|AP 675|

## D5 · Eixos federais

Foram lidos 7.087 códigos únicos de eixo principal B do SNV 202607A, agrupados em 167 BRs. Cada trecho entra uma vez por BR mesmo se a pista for duplicada. A soma de vl_extensa fornece a extensão oficial do eixo completo. A coluna de desenho mede sobre uma esfera de raio 6.371,0088 km os vértices já simplificados a 0,00065 grau e arredondados a cinco casas. Componentes é a contagem de conjuntos ligados pelas pontas dos trechos. Os eixos têm duas pontas externas e apenas um componente cada. As linhas mantêm a divisão original, sem criar ligações artificiais.

A continuidade cartográfica inclui trechos planejados (PLA) e travessias (TRV). Isso não garante passagem por estrada. Um trecho previsto como federal pode coincidir com via estadual. A tabela informa esses dois totais por BR. A lista situacoes mantém uma entrada por linha, na mesma ordem. O valor de extensão exibido é sempre o oficial. As dezesseis BRs obrigatórias aparecem primeiro.

|BR|SNV km|Desenho km|Desvio|PLA km|TRV km|Componentes|
|---|---:|---:|---:|---:|---:|---:|
|BR-040|1.139,5|1.129,8|-0,85%|13,9|0,0|1|
|BR-050|1.024,4|1.041,7|1,69%|495,0|0,0|1|
|BR-060|1.367,4|1.362,5|-0,36%|174,6|0,0|1|
|BR-101|4.577,5|4.521,8|-1,22%|931,4|4,5|1|
|BR-116|4.502,4|4.462,8|-0,88%|52,7|0,0|1|
|BR-135|2.515,1|2.495,0|-0,80%|680,0|0,0|1|
|BR-153|3.589,4|3.574,0|-0,43%|298,5|1,7|1|
|BR-163|4.470,7|4.433,3|-0,84%|1.040,5|55,8|1|
|BR-174|3.167,7|3.083,7|-2,65%|953,6|28,4|1|
|BR-230|4.989,7|4.897,3|-1,85%|837,9|5,3|1|
|BR-262|2.296,4|2.287,4|-0,39%|449,6|0,0|1|
|BR-277|734,4|727,5|-0,94%|0,0|0,0|1|
|BR-316|2.042,3|2.034,9|-0,36%|69,7|0,0|1|
|BR-319|885,9|881,2|-0,53%|0,0|12,4|1|
|BR-364|4.322,1|4.320,7|-0,03%|450,9|0,2|1|
|BR-381|1.186,0|1.170,6|-1,30%|275,6|0,0|1|
|BR-010|2.039,5|2.057,9|0,90%|510,3|0,2|1|
|BR-020|1.930,8|1.921,2|-0,50%|690,4|0,0|1|
|BR-030|1.224,1|1.215,7|-0,69%|99,0|0,1|1|
|BR-070|1.329,9|1.326,3|-0,27%|104,8|0,0|1|
|BR-080|672,3|678,7|0,95%|244,7|0,0|1|
|BR-104|670,9|668,9|-0,30%|79,8|0,0|1|
|BR-110|1.068,5|1.070,4|0,18%|245,7|0,0|1|
|BR-120|993,9|952,6|-4,16%|993,5|0,0|1|
|BR-122|1.917,6|1.912,8|-0,25%|1.370,2|0,0|1|
|BR-146|658,6|740,8|12,48%|281,1|0,0|1|
|BR-154|518,6|519,8|0,24%|453,3|0,4|1|
|BR-155|344,4|345,2|0,22%|0,0|0,0|1|
|BR-156|1.102,4|1.141,3|3,53%|312,0|0,0|1|
|BR-158|3.960,3|3.956,6|-0,09%|1.432,1|2,5|1|
|BR-210|2.467,8|2.410,1|-2,34%|1.655,4|0,0|1|
|BR-222|1.817,1|1.777,9|-2,16%|356,2|0,0|1|
|BR-226|1.763,2|1.740,1|-1,31%|278,0|0,0|1|
|BR-232|558,7|557,0|-0,30%|0,0|0,0|1|
|BR-235|2.306,0|2.290,3|-0,68%|1.035,9|2,2|1|
|BR-242|2.398,3|2.380,3|-0,75%|487,4|0,0|1|
|BR-251|2.487,0|2.464,3|-0,91%|1.767,2|0,7|1|
|BR-259|696,7|681,2|-2,22%|418,5|0,0|1|
|BR-265|918,3|881,7|-3,99%|552,1|0,0|1|
|BR-267|1.935,5|1.885,3|-2,59%|928,6|0,0|1|
|BR-272|920,2|878,1|-4,58%|800,2|0,0|1|
|BR-280|636,1|630,7|-0,85%|190,0|0,0|1|
|BR-282|681,4|673,7|-1,13%|0,0|0,0|1|
|BR-283|344,0|338,9|-1,48%|313,2|0,0|1|
|BR-285|730,1|718,5|-1,59%|33,9|0,0|1|
|BR-287|534,6|533,4|-0,23%|240,8|0,0|1|
|BR-290|726,0|722,8|-0,43%|0,0|0,0|1|
|BR-293|532,7|540,9|1,54%|63,1|0,0|1|
|BR-304|418,2|418,6|0,08%|0,0|0,0|1|
|BR-307|1.749,7|1.550,8|-11,37%|1.486,9|0,0|1|
|BR-308|634,8|609,6|-3,97%|317,6|0,0|1|
|BR-317|934,9|849,6|-9,12%|424,3|0,0|1|
|BR-324|1.269,8|1.279,6|0,77%|714,3|24,0|1|
|BR-330|1.480,1|1.442,1|-2,57%|1.103,3|0,0|1|
|BR-342|960,4|937,4|-2,39%|773,3|0,0|1|
|BR-343|737,9|737,7|-0,02%|0,0|0,0|1|
|BR-349|1.511,6|1.508,8|-0,19%|644,4|0,0|1|
|BR-352|796,9|807,4|1,32%|408,2|0,0|1|
|BR-354|864,1|902,3|4,42%|392,1|0,0|1|
|BR-356|477,0|477,7|0,16%|196,9|0,0|1|
|BR-359|655,6|672,5|2,58%|429,4|0,0|1|
|BR-361|261,3|265,1|1,45%|148,3|0,0|1|
|BR-363|13,6|11,7|-14,21%|6,8|0,0|1|
|BR-365|868,2|870,7|0,29%|0,0|0,0|1|
|BR-367|812,0|803,6|-1,04%|237,5|0,0|1|
|BR-369|1.224,1|1.196,4|-2,26%|806,5|0,0|1|
|BR-373|964,1|903,3|-6,31%|583,0|0,0|1|
|BR-374|600,1|607,3|1,21%|573,9|0,0|1|
|BR-376|910,2|904,5|-0,63%|82,7|0,0|1|
|BR-377|530,0|524,7|-1,00%|393,7|0,0|1|
|BR-383|582,0|562,4|-3,36%|511,7|0,0|1|
|BR-386|531,1|526,9|-0,80%|87,2|0,0|1|
|BR-392|668,8|666,6|-0,34%|228,9|0,0|1|
|BR-393|428,6|419,7|-2,07%|180,3|0,0|1|
|BR-401|200,0|201,9|0,95%|14,8|0,0|1|
|BR-402|704,5|683,8|-2,93%|275,5|0,0|1|
|BR-403|328,3|329,5|0,35%|242,6|0,0|1|
|BR-404|510,4|494,1|-3,19%|432,1|0,0|1|
|BR-405|247,4|247,4|0,00%|0,0|0,0|1|
|BR-406|176,3|175,8|-0,30%|0,0|0,0|1|
|BR-407|1.541,5|1.496,1|-2,94%|948,7|0,0|1|
|BR-408|173,5|172,5|-0,59%|59,7|0,0|1|
|BR-409|152,0|139,6|-8,18%|152,0|0,0|1|
|BR-410|35,8|35,8|-0,14%|0,0|0,0|1|
|BR-411|85,0|66,8|-21,40%|85,0|0,0|1|
|BR-412|145,7|144,6|-0,73%|0,0|0,0|1|
|BR-413|40,0|23,2|-42,09%|40,0|0,0|1|
|BR-414|439,6|419,3|-4,61%|163,1|0,0|1|
|BR-415|215,1|221,0|2,74%|179,4|0,0|1|
|BR-416|49,4|47,9|-3,03%|0,0|0,0|1|
|BR-417|235,0|233,5|-0,65%|235,0|0,0|1|
|BR-418|302,6|299,8|-0,91%|178,7|0,0|1|
|BR-419|386,6|382,5|-1,05%|0,0|0,0|1|
|BR-420|356,1|349,0|-1,98%|99,0|14,3|1|
|BR-421|296,1|291,6|-1,53%|227,0|0,0|1|
|BR-422|329,8|329,7|-0,04%|0,0|0,0|1|
|BR-423|555,7|555,8|0,01%|252,0|0,0|1|
|BR-424|262,1|260,6|-0,58%|32,9|0,0|1|
|BR-425|129,8|130,5|0,52%|0,0|0,0|1|
|BR-426|197,7|199,2|0,75%|164,8|0,0|1|
|BR-427|202,6|202,0|-0,32%|0,0|0,0|1|
|BR-428|197,0|197,0|-0,02%|0,0|0,0|1|
|BR-429|339,1|339,0|-0,02%|0,0|0,0|1|
|BR-430|425,9|414,1|-2,76%|210,3|0,0|1|
|BR-431|125,0|130,0|4,04%|79,4|0,0|1|
|BR-432|212,4|212,4|0,00%|0,0|0,0|1|
|BR-433|178,8|178,3|-0,26%|0,0|0,0|1|
|BR-434|72,4|60,3|-16,77%|53,0|0,0|1|
|BR-435|160,9|160,7|-0,10%|0,0|0,0|1|
|BR-436|18,1|18,1|0,12%|0,0|0,0|1|
|BR-437|80,5|78,8|-2,13%|0,0|0,0|1|
|BR-438|197,0|134,5|-31,73%|197,0|0,0|1|
|BR-439|78,2|82,4|5,38%|78,2|0,0|1|
|BR-440|9,0|10,0|11,65%|9,0|0,0|1|
|BR-441|300,0|324,6|8,20%|300,0|0,0|1|
|BR-447|16,3|16,2|-0,68%|10,1|0,0|1|
|BR-448|22,3|21,9|-1,96%|0,0|0,0|1|
|BR-450|36,7|36,9|0,51%|36,7|0,0|1|
|BR-451|434,4|426,1|-1,92%|412,1|0,0|1|
|BR-452|511,4|510,3|-0,21%|258,8|0,0|1|
|BR-453|309,3|309,6|0,09%|304,0|0,0|1|
|BR-454|70,3|75,0|6,64%|70,3|0,0|1|
|BR-455|166,0|178,0|7,24%|148,6|0,0|1|
|BR-456|218,2|219,2|0,48%|218,2|0,0|1|
|BR-457|184,5|183,8|-0,37%|184,5|0,0|1|
|BR-458|151,2|183,4|21,30%|85,2|0,0|1|
|BR-459|392,7|383,0|-2,46%|300,4|0,0|1|
|BR-460|79,3|77,9|-1,80%|79,3|0,0|1|
|BR-461|108,3|104,9|-3,17%|101,9|0,0|1|
|BR-462|97,0|97,0|-0,03%|97,0|0,0|1|
|BR-463|112,5|112,3|-0,16%|0,0|0,0|1|
|BR-464|490,4|493,1|0,54%|260,2|0,0|1|
|BR-465|32,1|31,7|-1,25%|0,0|0,0|1|
|BR-466|436,4|366,5|-16,01%|407,9|0,0|1|
|BR-467|117,3|117,4|0,07%|39,3|0,0|1|
|BR-468|142,2|141,0|-0,83%|0,0|0,0|1|
|BR-469|30,6|30,4|-0,56%|0,0|0,0|1|
|BR-470|721,3|711,5|-1,36%|8,1|0,9|1|
|BR-471|679,9|678,6|-0,19%|276,1|0,0|1|
|BR-472|656,6|626,0|-4,66%|323,9|0,0|1|
|BR-473|391,0|381,5|-2,43%|330,4|0,3|1|
|BR-474|160,5|157,6|-1,83%|0,0|0,0|1|
|BR-475|198,8|194,3|-2,27%|148,0|0,0|1|
|BR-476|399,8|391,2|-2,14%|40,9|0,0|1|
|BR-477|210,0|205,9|-1,97%|184,2|0,0|1|
|BR-478|333,0|329,9|-0,92%|281,6|0,0|1|
|BR-479|469,8|466,3|-0,75%|469,8|0,0|1|
|BR-480|258,8|255,4|-1,31%|216,5|0,0|1|
|BR-481|169,3|167,6|-1,00%|169,3|0,0|1|
|BR-482|416,3|384,0|-7,76%|310,7|0,0|1|
|BR-483|334,9|334,6|-0,09%|313,4|0,0|1|
|BR-484|339,3|305,4|-9,99%|258,5|0,0|1|
|BR-485|47,1|37,2|-21,00%|29,5|0,0|1|
|BR-486|167,1|164,6|-1,48%|164,7|0,0|1|
|BR-487|578,5|573,1|-0,93%|344,3|0,0|1|
|BR-488|6,0|5,9|-1,12%|0,0|0,0|1|
|BR-489|51,5|52,7|2,36%|51,5|0,0|1|
|BR-490|175,5|174,9|-0,35%|175,5|0,0|1|
|BR-491|255,2|252,4|-1,09%|255,2|0,0|1|
|BR-492|390,4|378,6|-3,03%|365,3|0,0|1|
|BR-493|123,7|121,9|-1,46%|0,0|0,0|1|
|BR-494|526,1|487,3|-7,38%|294,5|0,0|1|
|BR-495|34,5|32,4|-6,08%|0,0|0,0|1|
|BR-496|135,8|135,5|-0,22%|135,8|0,0|1|
|BR-497|360,5|360,0|-0,13%|328,9|0,0|1|
|BR-498|14,2|13,8|-3,00%|0,0|0,0|1|
|BR-499|18,3|18,2|-0,55%|13,4|0,0|1|

### Diferenças maiores que 10%

A distância tabulada e a medida sobre o traçado podem divergir, sobretudo nos trechos planejados, desenhados de forma esquemática, e em estradas de leito natural (LEN). Listamos o segmento com a maior contribuição absoluta à diferença em cada eixo afetado. A causa administrativa específica não consta no arquivo.

- BR-146 · 146BMG0140 (LEN), 51,6 km no SNV e 90,9 km desenhados.
- BR-307 · 307BAM0070 (PLA), 181,5 km no SNV e 127,4 km desenhados.
- BR-363 · 363BPE0030 (PLA), 6,8 km no SNV e 5,0 km desenhados.
- BR-411 · 411BAM0010 (PLA), 85,0 km no SNV e 66,8 km desenhados.
- BR-413 · 413BAM0010 (PLA), 40,0 km no SNV e 23,2 km desenhados.
- BR-434 · 434BCE0100 (PLA), 38,0 km no SNV e 28,3 km desenhados.
- BR-438 · 438BSC0030 (PLA), 71,0 km no SNV e 45,4 km desenhados.
- BR-440 · 440BMG0020 (PLA), 3,5 km no SNV e 4,6 km desenhados.
- BR-458 · 458BMG0030 (PLA), 33,7 km no SNV e 68,4 km desenhados.
- BR-466 · 466BPR0120 (PLA), 62,9 km no SNV e 37,4 km desenhados.
- BR-485 · 485BRJ0045 (PLA), 11,0 km no SNV e 6,4 km desenhados.

## D6 e D7 · Revisão e créditos

O sorteio de 20 itens e a conferência direta com os arquivos públicos pertencem à auditoria independente. Esta relação documenta a preparação e os metadados disponíveis à interface. As condições de uso e os endereços constam em [Fontes e ferramentas](../docs/ferramentas.md) e em `scripts/baixar.mjs`. A licença MIT integral segue no campo licenca.

- **estados** · IBGE · Malhas simplificadas e Localidades, Censo 2022 (tabela 4709). Consultado em 27/12/2026. Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º).
- **regioes** · IBGE · Malhas simplificadas e Localidades, Censo 2022 (tabela 4709). Consultado em 27/12/2026. Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º).
- **municipios** · IBGE · Malhas simplificadas e Localidades, Censo 2022 (tabela 4709). Consultado em 27/12/2026. Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º). Sedes municipais de Kelvin S. do Prado, licença MIT, consulta em 27/12/2026.
- **capitais** · IBGE · Malhas simplificadas e Localidades, Censo 2022 (tabela 4709). Consultado em 27/12/2026. Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º). Sedes municipais de Kelvin S. do Prado, licença MIT, consulta em 27/12/2026.
- **rios** · ANA · BHO 2013 v1.3, edição histórica de 22/07/2014, consultada em 27/12/2026. Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º). A extensão é a do curso cadastrado, inclusive fora do Brasil.
- **rodovias** · DNIT · Sistema Nacional de Viação 202607A, julho de 2026, consultado em 27/12/2026. Livre utilização dos dados abertos federais (Decreto 8.777/2016, art. 4º). Eixos principais, incluindo trechos planejados e travessias. Não indica condições de tráfego.
- **paises** · Natural Earth · Países 1:50 milhões, consulta em 27/12/2026. Domínio público.
