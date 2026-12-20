# Polimento 0.38.0

## Tela de título
- **Logo:** "Estandartes da Aurora" ganhou um logo grande em pixel art:
  - letras Cinzel convertidas em pixels, com rampa dourada, chanfro e contorno;
  - estrela de oito pontas;
  - faixa de tecido "da Aurora";
  - dois estandartes cruzados tremulando;
  - brilho que varre as letras.
- **Fundo** (`dist/kalandra/title-cine.js`): loop de viagem dimensional:
  - um túnel com quatro mundos (Terra, Kalandra, Marés e Jardins) que se alternam com onda de choque;
  - estrelas em dobra, anéis de runas, portal e raios;
  - fragmentos flutuantes (ilhota com torre, livro, lanterna, cristal);
  - Aurora de costas em primeiro plano, sobre uma rocha flutuante, com o estandarte.
- **Menu:** é o caderno da Aurora, com o mesmo pergaminho, pautas, espiral e marcador de fita dos outros menus do jogo.
- **Movimento reduzido:** com essa preferência ativa, a tela mostra um quadro parado.

## Técnicas: seletor + energia
- **Botões:** um só botão lança a técnica ativa (`Q`/`RT`/Técnica) e outro troca a técnica (`R`/`Y`/Trocar).
- **Custo:** cada técnica gasta cartas de energia. Giro da Brasa custa 2 cartas e Sopro Boreal custa 1. As cartas voltam com golpes certeiros; não há mais recarga por tempo.
- **HUD:** mostra um slot único com as cartas de custo e um selo com o ícone da próxima técnica.
- **Correção:** a câmera lenta do Sopro não funcionava porque uma chave duplicada (`slow`) era sobrescrita; ela foi renomeada para `chill`.

## Sopro Boreal redesenhado
- **Carga:** um cone pontilhado aparece no chão e flocos espiralam até a mão de Aurora.
- **Disparo:**
  - o chão congela acompanhando a onda;
  - fileiras de cristais facetados brotam e se estilhaçam em cacos;
  - fitas de vento correm em hélice.

## Tutorial da Iara
- **Quando a Iara fala:** só em momentos calmos, isto é, sem inimigos atacando ou por perto, sem projéteis e sem dano recente.
- **Intervalo:** há 14 s entre uma conversa e outra, ou 5 s para o tônico e a Alvorada.
- **Lições de combate** (rolar, combo, defesa, especial, técnica, troca) aparecem só com inimigos na sala.
- **Lições tranquilas** (correr, interagir, diário, pausa, árvore) aparecem só com a sala limpa.
- **Diário e pausa** são ensinados a partir da 2ª e da 3ª sala.
- **Técnicas:** a lição da técnica só aparece quando há energia para usá-la; a da troca, quando Aurora conhece duas.

## Cenas de fim de capítulo
- **Quando tocam:** na primeira conclusão de cada capítulo, antes de voltar ao Pátio.
- **O que contam:**
  - Arquivo: o Vigia descansa, os sinos tocam e a visão do quarto na Terra racha.
  - Jardins: o vidro mostra a cidade da Aurora, Orven, o Regente Vazio, aparece e o vidro estilhaça.
- **Encerramento:** a Iara comenta e um cartão de título fecha a cena.
- **Controles:** toque, clique, `Espaço` ou `A` avança; segurar pula.
- **Arte:** a qualidade final depende das folhas ilustradas descritas em [CENAS-DE-CAPITULO.md](CENAS-DE-CAPITULO.md). Até elas existirem, o jogo usa uma reserva procedural (ver a nota no topo de `chapter-cine.js`).

## Interface
- **Diário:** a aba de Registros ganhou um ícone próprio de pergaminho; antes repetia o da mochila.
- **Pausa do Pátio:** os controles deslizantes de volume foram alinhados.
- **Contador de salas:** o "n/N salas" agora fica logo abaixo do minimapa.
- **Dica do Santuário:** o texto foi atualizado para o novo esquema de técnicas.

## 0.38.1 — Capa ilustrada na tela de título

- `dist/kalandra/capa-animada.js` (motor Canvas 2D, 1344×756, grade 2×2) desenha a capa: `capa-base.jpg`, estrelas cadentes ocultas por `capa-sky-fg.png`, vórtice `capa-portal.png` (8×6 quadros de 224×396 a 18 fps em x=746/y=122) e Aurora `capa-aurora.png` (6×4 quadros de 220×338 em x=1068/y=390). Ajustes locais: `start()`/`stop()`, `onReady`/`onError` e pausa com a aba oculta.
- `title-cine.js` monta a capa em `#title-cover` (`focusX .62`, `fit cover`) e passa a desenhar só o logo num canvas transparente. Em telas deitadas (largura/altura ≥ 1,25), logo e caderno ficam no terço esquerdo (`.cover-left`, variável `--logo-cx`); em pé, centralizados.
- Gradiente escuro só na zona do menu; o portal e a Aurora ficam livres.
- Sem as imagens, o menu remove `.has-cover` e volta ao túnel procedural.

## 0.38.2 — Logo de pedra, caderno alinhado e passo-relâmpago

- **Logo** (`title-cine.js`, `buildLogo`/`drawLogo`): composto em pixels a partir da Cinzel.
  - Letras de pedra cinza-azulada como as colunas do portal: grão 2×2, rachaduras, musgo nas bordas de cima, bisel claro e borda teal à direita que pulsa com o vórtice.
  - Arco e anel armilar em bronze, com gema; trepadeiras.
  - "DA AURORA" em Pixelify teal entre filetes de bronze.
  - Contorno de 1 px em tom quente e sombra curta, em vez das bordas pretas grossas.
- **Caderno** (`menu-life.css`): cada item tem altura fixa e a própria linha pautada (antes a pauta era um fundo repetido e desalinhava). O texto não quebra mais (`white-space:nowrap`).
- **Passo-relâmpago** (correr + atacar), em `combat.js`:
  - `windup` .05: a Aurora esmaece num lampejo.
  - `travel` .07: ela cruza 104 unidades em subpassos de 6, sem atravessar paredes. `dashPathHits` fere uma vez cada inimigo no segmento percorrido.
  - Depois ela reaparece golpeando (`active` .2).
- **Visual do passo-relâmpago** (`room-motion.js`, `dashTrail`): colunas de luz na saída e na chegada (`blink`), faixa de luz no chão e um fio de luz à altura do corpo (`streak`), e 3 a 5 vultos teal espaçados pelo caminho, que somem do início para o fim. Durante o salto, `room-scene.js` não desenha a Aurora.
- **Sons** (`som.js`): `dashAttack` (zunido que sobe) e `dashArrive` (sino curto).

## 0.38.4 — Tudo no caderno

- **Botões** (`kalandra/style.css`):
  - `.banner-btn`/`.rune-btn` são placas de pergaminho com contorno de tinta em degrau (sombras laterais que não se encontram) e base escura. Os losangos marcadores usam a cor da estação.
  - Indisponível aparece desbotado, como tinta apagada.
  - `.hud-medal` (som/menu) usa o mesmo medalhão de pergaminho da sala.
- **Estações:**
  - O conteúdo de `#station-veil` fica dentro de `.sv-page`: moldura da Iara, espiral e fita.
  - Cores de tinta: `--ink`, `--ink-soft`, `--ink-strong` e `--ink-accent`, este último variando por estação.
  - No PC e no celular deitado o painel é lateral; em telas estreitas ou em pé, vira uma folha embaixo.
- **Pausas** (`menu-life.css`): `#pause` (Pátio) e `#pausePanel` (capítulos) usam o caderno da tela de título, com itens pautados e cursor em losango. O volume tem trilho de papel e preenchimento em vermelho do diário.
- **Sala** (`masmorra/style.css`): `#btnPause` e `#fullscreen` só aparecem com `body.touch`.
- **Teste preexistente:** `npm run test:gameplay` já falhava antes desta versão (espera `#roomFight`, que não aparece mais nesse fluxo) e não faz parte do CI.

## 0.38.5 — Cartões de expedição, vórtice e aba do diário

- **Seleção de expedição** (`kalandra/home.js`, `kalandra/expedition-art.js`, `kalandra/style.css`):
  - Cada capítulo é um `.xp-card`: cartão-postal levemente inclinado, com fita adesiva na cor da estação, lacre de cera com o número do capítulo e carimbo "Concluído".
  - A foto é um canvas de 128×58 px lógicos desenhado por `AuroraExpeditionArt.mount(canvas, id)`. Há uma camada-base fixa por capítulo e uma animada a 12 fps: água refletindo, chamas e vaga-lumes no Arquivo; brilho correndo no vidro, semente pulsando e pólen nos Jardins. Com movimento reduzido, fica só o primeiro quadro.
  - O texto mostra salas, guardião e recompensas (moedas, cobre e eco de `C.CHAPTERS`). Capítulo bloqueado aparece selado e em sépia, e o botão explica o que falta.
- **Vórtice do portal** (`kalandra/portal-vortex.js`):
  - Substitui o gradiente azul ao entrar numa expedição.
  - Uma íris de borda ondulada abre a partir do portal do Pátio (`courtyard.screenOf('gate')`). Dentro, um túnel espiral em ruído polar gira e acelera, cortado por filamentos de cor de destaque, estrelas puxadas em espiral e um anel de runas.
  - O final clareia com raios irregulares e apaga em degraus da paleta, com pontilhado Bayer.
  - Cada capítulo tem a sua paleta: azul e violeta no Arquivo, verde e rosa nos Jardins.
  - Sem o módulo, volta o gradiente antigo.
- **Diário** (`masmorra/menu.js`, `masmorra/style.css`): o botão de fechar virou uma aba de couro vermelho presa ao livro (`.book-close`), ao lado das abas do diário.

## 0.38.6 — Música da tela de título

- **Faixa:** `kalandra/sons/musica-titulo.mp3`, "Fantasy Orchestral Theme" de Joth (CC0, https://opengameart.org/content/fantasy-orchestral-theme). Está como no original: 3 min 11 s, começa serena e cresce até um ápice orquestral (cerca de 1:50 a 2:35).
- **Onde toca:** `showTitle()` chama `S.startMusic(3, 'musica-titulo', 5, .95)`. Enquanto o navegador não libera o áudio, o contexto fica suspenso; o primeiro gesto (`wake`) o libera. `playStory()` corta a faixa para o prólogo, e `showHub()` a troca pela música do Pátio.
- **Repetição** (`kalandra/audio.js`): a próxima volta de uma faixa agora é agendada no `onended` da fonte, ou seja, no relógio do áudio. Antes era agendada por `setTimeout` no relógio do navegador. Assim, uma faixa que esperou suspensa pelo primeiro gesto não se sobrepõe a si mesma. Isso vale também para a música do Pátio.
- Créditos em `credits.html` e `kalandra/sons/ORIGEM.md`.

## 0.38.7 — Abertura "RibS Games apresenta"

- **Módulo:** `kalandra/studio-splash.js` (`AuroraStudioSplash.play({ onDone, onGesture, audio })`).
  - O quadro é de baixa resolução (1 px lógico = 2 a 5 px de tela), com paleta fechada, pontilhado Bayer e sem desfoque.
  - Sprites gerados em código: emblema em losango de pedra chanfrada, com gema teal facetada, monograma R dourado e lâminas laterais. "RibS" usa a fonte Pixelify, recortada e pintada como pedra com luz teal e contorno fino. "GAMES" e "APRESENTA" usam uma fonte própria de 5×7.
- **Linha do tempo:**

  | Tempo | O que acontece |
  |---|---|
  | 0,2 s | Céu e aurora surgem |
  | 0,5 s | Montagem do emblema em espiral |
  | 1,9 s | Impacto, com clarão, onda de choque e faíscas |
  | 2,15 s | Varredura de luz revela RibS |
  | 2,55 s | GAMES acende letra a letra |
  | 2,95 s | APRESENTA é datilografado |
  | 3,3 s | Reflexo atravessa emblema e nome |
  | 5,0 s | Dissolve em blocos 2×2 até o preto |

  Ao todo são cerca de 5,8 s.
- **Pulo:** tecla, clique, toque ou botão do controle (A/B/Menu) pulam para o desfecho em 0,45 s.
  - As teclas são capturadas para não acionarem o menu que está por baixo.
  - O gesto também libera o áudio.
- **Som:** sinos, impacto grave e teclas sintetizados. Só tocam se o navegador já liberou o áudio; cada som só é agendado se o seu momento ainda não passou.
- **Quando aparece:**
  - Aparece a cada abertura de `index.html` que leva à tela de título.
  - Não aparece em `#patio`, `#retorno` nem pela opção "título" da pausa.
  - Com `?abertura=0` não aparece.
  - Sob automação (`navigator.webdriver`) só aparece com `?abertura=1`, para os testes irem direto ao título.
  - Uma camada preta `#studio-splash` já vem no HTML, para o menu não piscar antes do script carregar.
- **Entrada do título** (`home.js` `enterTitle()`, `menu-life.css`, `title-cine.js`):
  - A capa acorda do preto (`cover-wake`: brilho em 13 degraus e leve aproximação).
  - O logo se materializa da esquerda para a direita com pontilhado e frente teal (`scene.reveal(1.0, 1.5)`).
  - O caderno pousa com leve giro aos 2,3 s, e a versão aparece em seguida. A música do título entra junto.
- **Movimento reduzido:** a abertura mostra o quadro pronto por 1,8 s e sai.
