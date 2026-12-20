# Polimento de combate e menus — 0.37.3

## Combate

- Corte, estocada e pesado usam todos os seis quadros da folha de ações. As poses respeitam a preparação, o contato e a recuperação reais, inclusive com armas rápidas/pesadas.
- O avanço foi concentrado no contato, com desaceleração, preservando a distância total e as colisões. Golpes normais não ativam zoom nem câmera lenta global. A pausa local do impacto varia entre 52 e 88 ms; críticos e finalizações conservam suas reações próprias.
- Rastros diferentes para corte, estocada e pesado, partículas direcionais e impactos com cores elementais. Desenho do personagem arredondado ao pixel lógico.
- Giro da Brasa: preparação de 0,22 s e giro de 0,62 s, com movimento pelo teclado/analógico/toque, aceleração, freada, duas voltas e direção controlável. Cada inimigo recebe um impacto por uso; é possível alcançar novos alvos andando. Respeita colunas e paredes, permite esquiva após liberar e deixa fogo e faíscas com dissipação gradual.
- Sopro Boreal: conserva cone, alcance, lentidão e recarga; acrescenta cristais facetados e vento frio projetados no piso. As técnicas usam zoom de até 2,5% (Brasa) e 3,5% (Gelo), com câmera lenta leve (90% e 88% do ritmo). A opção de reduzir movimento desativa o zoom.

## Árvore Elemental

Quatro núcleos permanentes: Fogo, Água, Vento e Terra. Giro da Brasa pertence a Fogo; Sopro Boreal é um ramo de Água. As técnicas existentes mantêm aprendizado por um ponto e os saves anteriores continuam válidos. Mais de um elemento pode ser desenvolvido.

Os demais ramos são prévias marcadas **Em breve**: não podem ser aprendidos nem consumir pontos. Vento e Terra ainda não possuem golpes utilizáveis. A árvore aceita mouse, teclado, controle e rolagem em telas baixas.

## Menus

A capa existente ganhou portal animado, partículas quadradas e névoa discreta, com novo arranjo de título e ações. Pausas do Pátio e da dungeon usam molduras, realce de seleção e partículas no mesmo estilo. O cenário permanece visível e nítido ao fundo. A animação ambiente para em telas ocultas e respeita a preferência de movimento reduzido do sistema.

## Validação

- `npm test`: 131 testes de lógica, incluindo deslocamento e colisão durante a Brasa, direção, rastros, um impacto por alvo, integridade de pontos e estabilidade do avanço entre taxas de quadros.
- `npm run check`: sintaxe de todos os módulos ativos.
- `npm run test:web-current`: reciclagem, rótulos Xbox/PlayStation emulados e dash.
- `npm run test:combat-polish`: combo real, movimento da Brasa, renderização dos golpes e dos dois elementos, aprendizado na árvore, resoluções 1440×900, 1280×720 e 844×390, menus e movimento reduzido.

Validação automatizada no Microsoft Edge; celular e controle físicos ainda exigem conferência manual.
