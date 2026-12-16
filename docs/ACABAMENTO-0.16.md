# Acabamento visual — 0.16.0

Correção dos cinco pontos apontados nas capturas de 25/11/2026.

1. **Buracos:** anel contínuo de pedra quebrada, contorno interno fechado, alvenaria descendo verticalmente e sombra de profundidade. O desenho anterior deslocava as camadas do abismo em coordenadas do mundo, deixando recortes incoerentes. Área de colisão preservada.
2. **Poças da cisterna:** contorno orgânico com margem molhada, gradação de profundidade, sedimentos submersos e reflexos. Ondulações e faixas de luz se movem em toda a superfície. A água continua rasa e transitável.
3. **Loots:** arte original em canvas de 24×24, em cache, com silhuetas próprias para moedas, minério, frascos, ossos, cristais, tecido rúnico, armas, roupas e amuletos. Substitui os blocos e SVGs reduzidos de 12×12. Feixes de raridade menores e sombras no chão.
4. **Baús:** dois desenhos completos, fechado e aberto, com a mesma base e perspectiva. A tampa aberta tem madeira interna, moldura e uma cavidade visível; não é mais um recorte do sprite fechado com um quadrilátero por cima. Desenho original, em `dist/masmorra/treasure.js`.
5. **Mensagens:** saíram do canvas de baixa resolução e passaram ao HUD em resolução de tela/DPR. Fonte de sistema com mínimo de 14 px, contraste alto, quebra por largura medida e duração de 4,2 segundos. No celular, o aviso mais recente fica ao centro, longe dos botões; no PC, até três avisos ficam à direita acima da barra de ações.

## Verificação

- `npm test`: 43 testes passando.
- `npm run check`: sintaxe dos módulos, incluindo `treasure.js`.
- `npm run test:details`: abre baú, registra os drops, coleta espada e moedas pela simulação real, confere inventário/carteira, texto acentuado no canvas do HUD, fonte, limites e duração do aviso; captura PC e celular emulado.
- `test:iso-adventure`: navegação, colisões, combate, loot e portal nas cinco salas.
- `test:iso-trial` e `test:dungeon`: regressão da câmara e da versão vista de cima.

Capturas e relatórios em `art/iso-16/`, ignorados pelo Git. A verificação de celular é emulada, sem teste físico nesta revisão.
