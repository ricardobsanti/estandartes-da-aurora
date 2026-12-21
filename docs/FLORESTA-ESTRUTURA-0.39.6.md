# Floresta dos Ecos — estrutura 0.39.6

## Ilha e paredes
O piso voltou a ser retangular, mantendo 560×312 unidades e a perspectiva isométrica. A silhueta usada na renderização e na colisão é a mesma; os cantos agora são transitáveis. A borda é uma prateleira de solo e pedra com estratos verticais, musgo e raízes. As duas bordas de trás recebem paredes construídas pelo mesmo rasterizador de alvenaria dos capítulos anteriores. Trepadeiras e coroas irregulares mantêm o tema de ruína florestal. A frente permanece aberta, com postes baixos e degraus nas saídas para preservar a leitura do combate e do vazio.

## Entradas
Os portais decorativos soltos foram substituídos por ruínas sem função de passagem. Cada saída real possui uma estrutura ancorada no ponto correspondente: os arcos de trás se encaixam nas aberturas das paredes; as saídas da frente usam soleiras baixas. Os pilares possuem colisão individual, deixando o centro livre. A profundidade de desenho segue o mesmo ordenamento dos atores. As comportas continuam controlando as passagens submersas.

## Árvores
A técnica anterior alternava imagens inteiras e deslocava faixas horizontais, produzindo aparência de deformação. O motor agora separa conjuntos de folhas e move esses grupos sem esticar a arte. A copa interna escura cobre pequenos intervalos; tronco, raízes e galhos ficam estáveis. O ciclo usa 48 fases a 16 passos por segundo, com posições arredondadas ao pixel. As sombras continuam ancoradas na base. Movimento reduzido mantém a vegetação parada.

## Fundo e menu
Quatro ilhotas novas têm rochas estratificadas, solo, ruínas, árvores e raízes, com movimento vertical discreto. A arte RGBA original e o prompt estão em `dist/isometrico/assets/forest/`. A miniatura da Floresta no caderno usa uma renderização real do cenário, sem interface. O enquadramento da sala foi deslocado discretamente para acomodar as paredes.

## Verificação
Testes de lógica validam o retângulo, os cantos, o percurso entre entradas, o acesso à cura, os pilares e a progressão. Os testes de navegador verificam raízes e núcleo do tronco estáveis durante o ciclo, folhagem variável, ilhotas RGBA detalhadas, paredes, miniatura carregada e movimento reduzido. O teste `test:forest-refresh` grava uma prévia local do movimento para inspeção.
