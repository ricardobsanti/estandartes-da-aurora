# Polimento 0.21

Pedido: polir o cenário aprovado, manter a direção pixel art e retirar os buracos por enquanto. O estudo de Nonstop 2 segue em paralelo, com foco escolhido pelo usuário em combate e habilidades.

## Cenário

- Removidos seis buracos das cinco salas, inclusive suas colisões. Um teste percorre os antigos centros para impedir obstáculos invisíveis.
- Passagens laterais e inferiores recebem continuidade do piso, ombreiras de alvenaria nativa e transição de sombra. A porta norte mantém os quadros originais.
- Papéis soltos não bloqueiam o movimento; notas decorativas ficam próximas dos móveis.
- Vegetação tem o apoio corrigido pela transparência dos quadros. As luzes no chão usam chama pixelada sobre pedra; o recurso original chamado `candles` era uma imagem grande de cenário e não servia como objeto pequeno.
- Fontes e bicas usam os quatro quadros de animação. Água permanece em cinco poças pequenas, com contorno irregular e reflexo discreto, fora dos móveis.
- Musgo menos repetido e sombra junto à parede superior para melhorar o contato com o chão.
- Direções dos nomes de passagem corrigidas para norte/leste/sul/oeste na câmera atual.

Mantidos o baú nativo, a fonte Pixelify dos avisos e a câmera fixa. Nenhuma alternância de perspectiva foi reintroduzida. Os recursos extraídos não equivalem ao projeto-fonte original de Moonlighter; a simulação e os sistemas continuam no código de Aurora.

## Validação

- `npm test`: 43 testes aprovados.
- `npm run check`: sintaxe aprovada.
- `npm run test:moon-scene`: quatro URLs, movimento, câmera fixa e travessia dos seis antigos buracos aprovados.
- `npm run test:iso-adventure`: cinco salas conectadas, rotas, três combates, portal e joystick aprovados.
- `npm run test:details`: baú, coleta, inventário, avisos pixelados, passagem e composição da água.
- Capturas locais de revisão em `art/polish-021/` (diretório ignorado pelo Git).

O estudo de Nonstop 2 não altera ainda o combate deste protótipo.
