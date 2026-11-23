# Revisão 0.7 — Masmorra com combate da referência

Nova cena em `dist/masmorra/` (abrir `http://127.0.0.1:4173/masmorra/`). O Santuário 0.6 continua intacto em `dist/santuario/` para comparação. O código está legível e separado por responsabilidade:

| Arquivo | Papel |
| --- | --- |
| `tuning.js` | Todos os tempos, velocidades e distâncias, vindos de `REFERENCIA-MOONLIGHTER-OBSERVADA.md` |
| `dungeon.js` | Andar de 7 salas em grade, portas, colisão, pontos de entrada, cenário e posições de inimigos |
| `combat.js` | Simulação sem DOM: herói, combo, rolamento, poção, dano, inimigos, projéteis, loot e sala |
| `render.js` | Canvas 2D em resolução lógica de 288 px de altura; sprites, piscadas, rastros, efeitos e HUD |
| `main.js` | Entrada (teclado, mouse, joystick de toque, controle), transição entre salas e telas |

## O que segue a referência observada

- Caminhada a 105 px/s, sem aceleração e com parada instantânea.
- Rolamento de 0,45 s (mergulho no ar com sombra no chão, cambalhota que desacelera e poeira), com invulnerabilidade até 0,36 s.
- Combo de três golpes com entrada antecipada: arco, estocada e giro final (o corpo passa pelas quatro vistas), com recuperação longa. O ataque prende o movimento, com um pequeno avanço. Rolar cancela o fim do golpe.
- Acerto com pausa de impacto de 65 ms, inimigo piscando vermelho e depois branco, estrela de impacto, número de dano (branco que avermelha) e barra de vida que só aparece após o primeiro golpe, com o dano recente em branco.
- Morte com silhueta pálida, nuvem, poeira e loot quicando; o loot é recolhido ao passar por cima.
- Salas do tamanho da tela com câmera fixa e transição deslizante; portas trancam até a sala ser limpa; a primeira sala é segura.
- Inimigos próprios: **Eco**, que persegue, avisa com tremor/brilho por 0,5 s e dá um bote; e **Sentinela**, uma torreta que brilha cada vez mais por 0,35 s antes de disparar.
- Tônico de 0,75 s, com cura só no fim do gole.
- Sala final com altar de luz que conclui o andar, e tela de fim de expedição com materiais, inimigos derrotados e salas exploradas.

## Controles

PC: WASD/setas para mover, J/K ou clique para atacar, Espaço/Shift para rolar, E para o tônico. Controle: A rola, X ataca, B usa o tônico. Celular: joystick analógico, botões de ataque, rolar e tônico, em paisagem.

## Verificação

`npm test` (32 testes, 9 da masmorra), `npm run check` e `npm run test:dungeon` (Edge: troca de sala, portas trancando, sala limpa e sem erros no console). Toque verificado em emulação de celular em paisagem.

## Limites conhecidos

- A arte ainda é a do Santuário. O combo reaproveita a folha de golpe única e desenha rastros diferentes por golpe; o mergulho do rolamento usa a folha de esquiva. Folhas próprias para estocada, giro e mergulho darão o acabamento final.
- Sem som. (O diário entrou na 0.7.1, abaixo.)
- Progresso só na sessão. Sem servidor multiplayer.

## 0.7.1 — Paisagem, botões e diário

- **Paisagem sempre**: no celular em retrato, o palco inteiro gira 90° e o jogo roda deitado; o joystick converte o toque para as coordenadas do palco. "Entrar" e o botão ⛶ pedem tela cheia e travam a paisagem quando o navegador permite.
- **Botões de toque**: ícones próprios em pixel art (SVG), moldura dourada dupla, reflexo em arco, animação de pressão com anel de impacto, contador de tônicos, pontos que acendem a cada golpe do combo e joystick com marcações de direção e pedra central. Os controles somem enquanto o diário está aberto.
- **Diário** (`menu.js`, tecla I/B/Tab, botão Diário ou Y/Select no controle): livro próprio que sobe em 0,2 s com leve rotação e desce em 0,17 s; o mundo escurece e **continua rodando** (o herói fica parado e pode beber tônico pelo diário).
  - Abas em fita na lateral (Q/E): **Mochila** (grade de 20 espaços, detalhes do item, herói animado, arma/traje/talismã, atributos com prévia ▲▼ ao selecionar um equipamento), **Bestiário** (inimigos encontrados, derrotados, descrição e dica de combate), **Mapa** (andar explorado, sala atual e altar) e **Opções** (reduzir tremor, recomeçar, Santuário e controles).
  - Cursor de quatro cantos, setas/WASD para navegar, J/Enter para usar ou equipar, R para organizar, arrastar item para trocar de espaço ou equipar, barra de comandos clicável.
- Equipamento afeta o combate: a arma escala o dano (Lâmina de Cobre: 25 → 32) e o traje reduz o dano recebido. A expedição começa com uma Lâmina de Cobre e um Casaco do Peregrino na mochila.
- Capturas em `docs/capturas-0.7.1/`. O teste de navegador também cobre o diário (abre sem pausar o mundo, equipa pelo teclado e fecha).

## 0.7.2 — Animações, cenário e efeitos

- **Animações por quadros-chave** com tempo fixo (`SEQ` em `render.js`): corte limpo, estocada com traço de velocidade e golpe pesado acima da cabeça (preparação mais longa, onda de choque, pausa de impacto maior, clarão e tremor). Saíram os arcos desenhados por código que duplicavam o rastro do sprite e a troca de vistas do giro. O rolamento segue a direção do movimento, com pequeno salto.
- **Cenário** (`decor.js`, pixel art própria):
  - paredes com estandartes, correntes, nichos com velas, rachaduras, raízes e teias;
  - piso com manchas, rachaduras, musgo, poças com gotas pingando, grade, entulho, ossos, crânios e cogumelos luminosos;
  - **potes quebráveis** que soltam seiva ou tônico;
  - batentes nas portas e sombras projetadas pelas paredes.
- **Iluminação** com escuridão real e poças de luz (tochas, braseiros, nichos, cogumelos, herói, projéteis, runas e altar); faíscas, poeira no ar e gotas.
- **Efeitos de combate:**
  - rastro de imagens fantasmas no rolamento (verde-água) e no avanço do golpe pesado (dourado);
  - poeira dos passos e do início do rolamento;
  - respingos que voam e caem: ícor roxo nos ecos, lascas de pedra na sentinela e sangue no herói;
  - **manchas que permanecem no chão** da sala;
  - desfoque radial no golpe pesado e ao levar dano, clarão branco no impacto pesado e coice de câmera na direção do golpe;
  - borda vermelha ao levar dano e pulsando com vida baixa, com o coração do HUD batendo.
  Tudo que mexe a tela respeita "Reduzir tremor".
- **Opções → Escuridão da masmorra:** Baixa, Média ou Alta (guardada no navegador).
- Ferramenta `tools/capture-anim.cjs` grava a sequência de animação do jogo real para revisão quadro a quadro. Capturas em `docs/capturas-0.7.2/`.

## 0.7.3 — Golpe especial "Alvorada" e cenário rico

- **Alvorada** (K, LB/RB/RT no controle, botão da estrela no celular):
  - **Barra dourada:** enche ao acertar inimigos (+9 por golpe, +15 no golpe pesado) e fica no HUD sob a vida, brilhando quando cheia. No celular, o botão da estrela enche como um anel e pulsa quando está pronto.
  - **Carga (0,62 s):** o mundo entra em **câmera lenta** (12% da velocidade). A câmera **aproxima** no herói (até 1,45×), as cores esmaecem, a tela **escurece** em volta com um foco de luz no herói, entram **faixas de cinema** e linhas de velocidade convergem para ele. O herói sobe com a espada erguida, envolto numa aura dourada.
  - **Liberação:** anel de luz com raio de 150 e 70 de dano em todos os inimigos dentro dele, cortes em cruz, potes quebrados e projéteis dissolvidos. Há clarão, separação de cores (aberração cromática), desfoque, tremor e o título "ALVORADA". A câmera recua além do normal e volta. O tempo retorna suavemente ao normal em 0,5 s. O herói fica invulnerável durante todo o especial.
- **Cenário inspirado na composição das salas da referência:**
  - **Piso "pintado" pixel a pixel:** manchas orgânicas de tons, áreas de lajotas antigas parcialmente cobertas por terra, lajes afundadas, musgo junto às paredes, seixos e escurecimento nas bordas.
  - **Cantos:** aglomerados de pedras sombreadas com musgo (algumas com musgo luminoso), cristais luminosos ou restos de esqueleto.
  - **Bordas:** mesas de pedra com jarro, caixote e vela, pilhas de caixotes, candelabros com chamas animadas, baús, barris e barricadas.
  - **Centro:** às vezes um par de pilares ou ruínas; pedrinhas e tufos espalhados.
  - **Paredes:** contorno escuro grosso entre piso e paredes e trepadeiras com flores caindo.
  - **Ambiente:** luzes próprias de cristais, musgo luminoso, candelabros e velas, e névoa atravessando a sala devagar.
- Capturas em `docs/capturas-0.7.3/`. Novo teste de regras para o especial (33 no total).

## 0.8.0 — Cripta com pacote de arte, loot e mochila nova

- **Cenário:** pacote gratuito "Rogue Fantasy — Catacombs", de Szadi art (domínio público, uso comercial; só não pode ser revendido). O pacote original fica em `art/pacotes/` (fora do git). O jogo leva só as folhas usadas, em `dist/masmorra/assets/cripta/`, com licença e créditos. As folhas são clareadas uma vez ao carregar.
- **Salas montadas como cenas** (`dungeon.js` → `TEMPLATES`), com passagens das portas sempre livres:
  - **Capela:** caixões encostados, corredor entalhado, velas e altar.
  - **Ossuário:** sarcófagos sobre lajes.
  - **Salão:** colunas sobre lajes grandes.
  - **Poço:** buraco central com postes e correntes.
  - **Depósito:** grade, caixas e urnas, e um baú.

  A parede do fundo (`cripta.js`) tem pilastras, nichos com ossos, janelas gradeadas, correntes, caldeirões e tochas animadas, além do arco de pedra na porta norte. Peças largas têm colisão por vários círculos. Buracos no chão não bloqueiam golpes nem tiros.
- **Loot** (`items.js`):
  - **Inimigos:** sempre soltam moedas, mais materiais e uma chance de equipamento.
  - **Urnas e caixas:** quebram com golpe.
  - **Baús:** abrem com golpe e despejam o tesouro em leque. Trazem sempre moedas e um equipamento, às vezes um tônico ou uma gema. Ao limpar uma sala de combate há 50% de chance de surgir um baú, e no altar final o baú é garantido.
  - **Itens novos:** osso antigo, mortalha rúnica, gema da aurora, espada de ferro antigo, lâmina rúnica, cota da cripta, manto do guardião e amuleto lunar.
  - **Visual:** equipamentos no chão mostram um feixe de luz na cor da raridade. A coleta espera os itens pousarem, e os avisos usam a cor da raridade e somam as moedas. A carteira aparece no HUD e no resumo da expedição.
  - **Talismãs:** aceleram a barra da Alvorada.
- **Mochila mais clara:**
  - selos ▲ (melhor que o equipado) e ▼ (pior) e faixa da raridade nos itens;
  - comparação "Equipado agora" contra "Este item", com a diferença;
  - botão grande Equipar, Guardar ou Beber;
  - o espaço de destino acende; os espaços mostram tipo, nome e valor;
  - ao equipar, o espaço pulsa e o aviso mostra "Ataque 25 → 39";
  - o ataque das armas aparece no mesmo valor da ficha do herói.
- **Testes:** 38 de regras (baú, urnas, tabelas de loot, talismã, baú de recompensa e composição de todas as salas), mais `test:dungeon` e `test:iso`. Capturas em `docs/capturas-0.8.0/`.

## 0.8.1 — Vento e vida na cripta

- `wind.js`: brisa contínua e rajadas que atravessam a sala a cada ~7,5 s. Objetos pendurados e plantas são desenhados em fatias de 1 px deslocadas conforme a altura, para balançar sem girar (e sem borrar) o pixel art.
- **Balançam com o vento:** estandartes de pano, correntes e caldeirões pendurados, trepadeiras com folhas e flores caindo da parede, e as chamas das tochas.
- **Partículas:** poeira em riscos onde a rajada passa, folhas secas rodopiando, esporos luminosos subindo e piscando, faíscas desviadas pelo vento. Teias nos cantos.
- **Sombras dinâmicas:** colunas, caixões, postes, sarcófagos, baús, urnas, o herói e os inimigos projetam sombras alongadas para longe de cada tocha ou vela próxima, tremulando com o fogo.
- Capturas em `docs/capturas-0.8.1/`.

## 0.8.2 — Bordas da cripta, defesa e corrida

- **Bordas e passagens:**
  - As paredes laterais e de baixo agora são o topo de uma parede grossa de pedra (blocos intercalados nas cores do pacote, aresta clara voltada para a sala, escurecimento para fora).
  - As passagens laterais e de baixo têm batentes de pedra e um corredor que some na escuridão.
  - A janela gradeada saiu da parede do fundo, porque parecia uma porta.
  - O salão virou uma colunata horizontal (as colunas não se sobrepõem mais).
- **Interrupção:** acertar o eco durante a preparação ou o bote cancela o ataque dele ("Interrompido!").
- **Defesa:** L, botão direito do mouse, LB/LT no controle ou o escudo no celular, sempre segurando. O herói anda a 45% da velocidade e reduz o dano frontal a 20% (menos a defesa do traje). Pelas costas não protege. Rolar ou atacar saem da guarda.
- **Aparar:** guarda erguida até 0,2 s antes do golpe anula o dano ("Aparado!"), atordoa o eco por ~1 s, dá +20 de energia da Alvorada e devolve projéteis, que passam a ferir inimigos.
- **Correr:** segurar Espaço (ou A no controle, ou o botão de rolar no celular) depois do rolamento faz o herói correr a 1,65× a velocidade, com poeira e corpo inclinado. Soltar volta a andar.
- Testes: 43 de regras (cinco novos para defesa, aparar, projétil devolvido, interrupção e corrida). Capturas em `docs/capturas-0.8.2/`.
