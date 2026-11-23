# Protótipo isométrico (0.8)

Página: `dist/isometrico/` → `http://127.0.0.1:4173/isometrico/`. A versão de cima continua em `dist/masmorra/`.

## Como funciona

- **Mesma simulação.** Combate, salas, portas, inimigos, loot, potes, diário e botões vêm de `dist/masmorra/`. Só o desenho muda (`iso.js`), com projeção isométrica 2:1 (escala 0,62).
- **Controle relativo à tela.** O movimento é girado 45° para o mundo; a vista do sprite e a direção do golpe seguem a tela. O combate aceita `input.faceMove` e `world.dirToWorld` para isso.
- **Salas quase quadradas** (12×11 tiles, contra 15×9 na visão de cima). Os cenários são redistribuídos proporcionalmente ao interior.
- **Cenário gerado pixel a pixel**, sem distorcer a arte de cima:
  - piso de lajes com subdivisões e musgo;
  - paredes de tijolo ao fundo, com topo, arcos de porta, estandartes e correntes acompanhando a inclinação, tochas, rachaduras e teias;
  - plataforma flutuando no vazio, com laterais de pedra, raízes pendentes e passagens nas bordas da frente.
- **Ordem de desenho** pela profundidade (x + y do mundo). Escuridão com poças de luz, faíscas, gotas e esporos no vazio. A troca de sala escurece e clareia.

## Limites do protótipo

- Herói e inimigos usam a arte atual, só com vistas de frente, costas e perfil. Andando na diagonal o sprite aparece de perfil. Para acabamento final, o ideal são vistas diagonais (4 ou 8 direções) para todas as animações.
- Sem transparência quando o herói passa atrás de colunas altas e sem desníveis/escadas.
- Os objetos (barril, caixa, braseiro, pilares) são sprites de frente, o que funciona, mas peças desenhadas para o ângulo isométrico ficariam melhores.

## Verificação

`npm run test:iso` (direção do controle, troca de sala, sem erros) e `npm run test:dungeon` para a versão de cima. Capturas em `docs/capturas-0.8-iso/`.
