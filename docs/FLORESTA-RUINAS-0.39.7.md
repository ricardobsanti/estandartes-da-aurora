# Floresta dos Ecos — paredes 0.39.7

As paredes da 0.39.6 foram substituídas por uma alvenaria quebrada composta de blocos individuais. O módulo `dist/isometrico/forest-walls.js` define uma planta estável por sala, com trechos desabados, coroas irregulares, pedras lascadas, marcas de desgaste e musgo. A projeção e o perímetro continuam iguais ao piso retangular; as extremidades dos vãos respeitam os pilares existentes. Os apoios junto aos arcos conservam a altura de 57 unidades, enquanto as partes danificadas caem para 16–40 unidades.

Raízes fixas descem pelas juntas e chegam ao piso. As folhas são grupos pequenos com as pontas movidas pelo vento em pixels inteiros; a animação não desloca as pedras nem estica a parede. O musgo do topo permanece ancorado. Entulho e pedras pequenas ficam junto à base dos trechos quebrados e longe das portas. A linha de contato escura liga a parede ao piso.

Cada sala recebe duas lanternas em segmentos suficientemente altos. Suportes e caixas são desenhados na mesma coordenada usada pela chama e pela iluminação, evitando luz sem origem. A luz âmbar contrasta discretamente com as pedras frias e a vegetação. A opção de movimento reduzido congela o movimento adicional e a chama.

A composição estática é armazenada na mesma imagem da sala; apenas folhas e chamas são atualizadas por quadro. O sistema preserva os limites, as colisões, os puzzles e a progressão. Não há novas imagens geradas por IA nesta revisão: pedra, raízes, folhas e lanternas usam o rasterizador do próprio jogo.

`forest-postcard-v7.png` atualiza a miniatura do caderno com uma renderização real. Para regenerar: `node tools/render-forest-postcard.cjs`.

Os testes verificam alturas variadas, posições no perímetro, apoios, vãos, lanternas ancoradas, animação das folhas, renderização e movimento reduzido, além das regressões de navegação, combate e comportas.
