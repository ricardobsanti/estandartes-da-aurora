# As Criptas de Véspera — 0.14.0

A visão isométrica segue como direção definitiva. Esta versão amplia as salas, enriquece e anima o cenário a partir da leitura das capturas do Moonlighter (`C:\Projetos\Moonlighter-Analise\observacao`), acrescenta névoa de profundidade e dá às barras de vida e energia um movimento "old school".

## O que a referência mostrou

Nas salas de masmorra do Moonlighter o chão não é uma grade uniforme: há manchas orgânicas grandes de musgo e umidade, lajotas soltas, entulho e pedras musguentas em grupos, trepadeiras caindo do alto das paredes, vegetação na base delas e partículas no ar. A leitura foi aplicada com arte procedural própria; nenhum recurso do jogo foi copiado.

## Mudanças

- **Salas maiores:** a sala passou de 11×10 para 14×12 (piso de 384×288). As composições da expedição foram desenhadas em 288×224 e são escaladas por `AuroraIsoScenery.map`. Quando a sala não cabe na tela, a câmera segue o herói com suavização e para nas bordas da sala.
- **Mais objetos por sala:** colunas quebradas, urnas, entulho, placas e vegetação extras.
- **Buracos:** nova peça `pit`, com borda de lajotas partidas, parede interna de tijolos, abismo em degradê, raízes caindo e névoa subindo. Bloqueia a passagem, mas projéteis passam por cima.
- **Chão vivo (`dist/isometrico/ambiente.js`):**
  - manchas de umidade, musgo e poeira com textura pontilhada;
  - sujeira acumulada na base das paredes;
  - lajotas soltas, entulho, ossos e caveiras;
  - quantidades por tema: a cisterna é mais verde e o ossuário é seco e cheio de ossos.
- **Animações:**
  - tufos de capim balançando com o vento da masmorra e se afastando quando o herói passa;
  - trepadeiras balançando nas paredes;
  - estandartes, agora atrás dos atores;
  - ratos que andam pela sala e fogem do herói;
  - mariposas em volta das luzes;
  - fachos de luz com poeira;
  - esporos luminosos com a cor de cada sala;
  - pó caindo do teto de vez em quando e sempre num golpe forte (com congelamento do impacto).
- **Névoa de profundidade:** fora de um oval em volta do herói, a cena é desfocada e coberta por um véu frio, como uma lente de foco curto. O HUD continua nítido. Para comparar sem névoa, use `?nitido=1`.
- **Barras "old school"** (`render.js`, vale para todas as cenas):
  - a barra de vida é desenhada em gomos que "fervem" a 12 quadros por segundo;
  - ao levar dano, o bloco sacode proporcionalmente ao golpe, pisca em branco e o coração se achata;
  - com vida baixa, há tremor contínuo e o vermelho pisca;
  - ao curar, a barra dá um pulinho;
  - na energia, o gomo que enche salta; com a barra cheia, os gomos ondulam.

## Verificação

- `npm run check`: ok.
- `npm test`: 43 testes passando.
- Testes de navegador `test:iso-adventure`, `test:iso`, `test:iso-trial` e `test:dungeon`: ok, sem erros no console.
- O teste da expedição confirma que chegadas, rotas e inimigos continuam livres, com os buracos no lugar.

Esta versão não foi testada em celular físico.

Capturas locais ficam em `art/iso-14`, pasta ignorada pelo git.

## Revisão do HUD (pedido após a primeira rodada)

- **Corações em pixel**, um a cada 20 de vida, com quartos de coração. Cada coração treme como traço fervendo. O coração atual bate mais rápido com vida baixa.
  - Ao perder pedaço, o coração sacode, pisca em branco e solta cacos.
  - Ao curar, os corações pulam em onda.
- **Energia em quatro cartas.** Cada carta enche de baixo para cima e vira mostrando a estrela da Alvorada. Com a barra cheia, as cartas dançam com contorno dourado.
- **Recursos com ícones:** ouro, tônicos e mochila.
- **Ações no PC:** os textos da direita viraram medalhões de desenho animado (J, Espaço, L, E, K, I). Eles tremem, pulam ao usar a ação e ficam acinzentados quando indisponíveis. A estrela gira raios quando a Alvorada está pronta. Em tela estreita, os medalhões ficam em coluna.
- **Barra de cima da expedição removida** ("Nova jornada" e "Câmara anterior"). Ao entrar em cada sala, e quando ela é liberada, aparece um cartão com nome, progresso e passagens, que entra balançando e some sozinho.
- **Telas altas** (janela estreita ou retrato): a cena e o HUD ganham zoom para ocupar a altura, e a câmera segue o herói.

## HUD cartoon em alta resolução (segunda revisão)

O HUD passou para uma camada própria (`canvas#hud`, `dist/masmorra/hud.js`), desenhada na resolução da tela, sem o quadriculado do pixel art. Vale para o isométrico e para a versão vista de cima.

- **Corações redondos de desenho animado**, com contorno grosso, sombreado e brilho. Os quartos são fatias de torta, sem linhas internas. Ao perder pedaços, o coração sacode, pisca em branco e solta cacos.
- **Cartas de energia** lisas: enchem de baixo para cima, viram mostrando a estrela e dançam com brilho quando a barra está cheia.
- **Barra de ações no centro inferior (PC)**, como em outros RPGs:
  - espada (J), rolamento (Espaço, gira), escudo (L), tônico (E), Alvorada (K) e diário (I);
  - o tônico mostra o número de doses no próprio botão;
  - a Alvorada tem anel de energia e raios quando está pronta;
  - os medalhões tremem, pulam ao usar e ficam acinzentados quando indisponíveis.
- A informação da mochila saiu do HUD. O ouro continua sob as cartas.
- No celular continuam os botões de toque; o tônico já mostra o número.
