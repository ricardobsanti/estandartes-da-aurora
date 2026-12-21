# Floresta dos Ecos suspensa no vazio — 0.39.2

## Direção aprovada durante a revisão
A floresta é um fragmento de Kalandra suspenso no vazio do espaço. Solo, borda e fundo têm funções visuais diferentes: o chão é opaco, legível e iluminado; raízes e faces rochosas marcam a margem; o céu escuro fica atrás, com estrelas, névoa e outras ilhas distantes. Os capítulos I e II mantêm seus cenários atuais.

## Área de jogo e enquadramento
A área delimitadora cresceu de 432×240 para 560×312 unidades (cerca de 69% na área do retângulo). A silhueta tem cantos arredondados e recortes, com colisão baseada no mesmo polígono desenhado. A escala de Aurora e dos monstros permanece a mesma; a ampliação dá mais espaço físico ao combate. Vegetação, inimigos, adereços e entradas foram redistribuídos. Portas, mapa, rios, limites de projéteis e avisos do chefe usam os novos limites.

A navegação mantém grades separadas por raio dos inimigos e invalida todas quando um obstáculo quebra. Isso evita reconstruções sucessivas ao alternar criaturas de tamanhos diferentes nas ilhas maiores.

A câmera preserva a vista da ilha nas telas largas e acompanha discretamente Aurora nas telas estreitas, com coordenadas arredondadas para manter pixels nítidos. Entrar em outro capítulo restaura os limites originais. A ponte tem altura visual de apoio para os pés dos personagens.

## Cenário e movimento
- Retirada a mata repetida que preenchia todo o fundo de verde.
- Céu em pixel art com nebulosas pontilhadas, estrelas cadentes esparsas e fragmentos distantes.
- Névoa translúcida em três profundidades se desloca somente no vazio, atrás da superfície opaca da ilha.
- Faces rochosas afuniladas, estratos, raízes suspensas e pequenos cristais sob a margem.
- Árvores com troncos ramificados e copas recortadas, novas imagens base em pixel art e movimento restrito à folhagem; raízes ficam ancoradas. Flores, samambaias e lanternas têm quadros nativos próprios.
- Luz ambiente fria, pontos de luz dourada nas lanternas e brilho discreto em totens e sementes. Círculos rúnicos destacam locais importantes.
- Cachoeira: cada coluna começa na interseção entre o rio e a borda real, projetada em isométrico. A espuma segue essa diagonal; os fios descem e se desfazem em partículas, sem uma faixa horizontal flutuando fora do leito.
- A vazão e a largura acompanham o nível das comportas. Os puzzles e caminhos secretos da 0.39.1 são preservados.
- Movimento reduzido congela vento, meteoros, névoa e partículas decorativas; a drenagem funcional permanece disponível.

## Arte e validação
[Arquivos e origem da arte](../dist/isometrico/assets/forest/ORIGEM.md). A nova base das árvores usa `image_gen` integrado; [prompt integral](../dist/isometrico/assets/forest/PROMPT-TREES-VOID-V2.md). Os PNGs anteriores ficam como histórico, sem uso no carregamento atual.

`npm test`: lógica da campanha, puzzles, área ampliada, colisão da ilha, restauração dos limites dos outros capítulos e interseção das quedas com a margem. `npm run check`: sintaxe.

`npm run test:forest-visual`: contraste entre chão/vazio, animação do fundo e das plantas, alinhamento da queda, câmera nas quatro bordas, tamanho de tela estreito e movimento reduzido. `npm run test:forest`: as 23 salas, portal, chefe e retorno. `npm run test:forest-sluices`: água alta/baixa, revisitas, pausa e áudio. As regressões Web e os encerramentos anteriores também são conferidos.

Os testes verificam funcionamento; a avaliação artística permanece com o jogador. As capturas intermediárias da revisão não representam etapas aprovadas do acabamento.
