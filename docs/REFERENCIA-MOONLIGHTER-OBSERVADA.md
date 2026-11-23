# Referência observada — Moonlighter em execução

Data: 23/11/2026. Observação direta do jogo instalado (versão 1.15.8), rodando a 3440×1440, com captura de tela a ~60 Hz e envio de teclas com horário controlado. Ferramentas e capturas ficam em `C:\Projetos\Moonlighter-Analise\tools` e `...\observacao` (fora do repositório).

**Unidade:** "px" = pixel de jogo. A resolução lógica do jogo é 480×270, ou seja, 1 px = 5,33 px de tela na captura. Os tempos incluem ~60–90 ms de latência de entrada e captura. Os valores servem para reimplementar a sensação de jogo com código e arte próprios. Nenhum recurso do jogo foi copiado.

## 1. Movimento

| Item | Medido |
| --- | --- |
| Velocidade de caminhada (masmorra/vila) | **~105 px/s**; constante desde o primeiro quadro (sem aceleração perceptível) |
| Velocidade dentro de casa/loja | ~72 px/s (o jogo desacelera em interiores) |
| Parada | Instantânea ao soltar a tecla; sem deslize |
| Diagonais | Normalizadas (mesma velocidade) |
| Ciclo de caminhada | Sprites a ~10–15 quadros/s; 4 direções visuais (cima, baixo, perfil espelhado) |

## 2. Rolamento (Espaço)

- Duração total de **~0,45 s**, deslocamento de **~58 px** (≈3,5 tiles de 16 px).
- Fase 1: **mergulho** (≈0,16 s, pico de ≈165 px/s). O corpo fica horizontal e no ar, e a sombra se separa do corpo.
- Fase 2: **cambalhota encolhida** (≈0,18 s), desacelerando.
- Na aterrissagem: **nuvem de poeira** atrás e retorno imediato à caminhada se a direção estiver pressionada.
- Segue a direção do movimento (ou a direção em que o personagem olha, se parado).

## 3. Combo de espada (J)

Os sprites de ataque trocam a cada **~67 ms (~15 quadros/s)**. Um toque gera um golpe, e toques durante o golpe enfileiram o próximo.

| Golpe | Preparação | Impacto/rastro | Fim | Observação |
| --- | --- | --- | --- | --- |
| 1 — corte em arco | ~100 ms (corpo vira, espada atrás) | arco translúcido em meia-lua ~130 ms | ~250 ms | pequeno avanço |
| 2 — estocada | ~80 ms | lâmina estendida à frente | ~230 ms | avanço curto |
| 3 — giro final | ~70 ms | arco maior + giro de corpo ~230 ms | **recuperação ~300 ms** | mais dano/alcance |

Três golpes encadeados levam ~1,1 s do primeiro toque ao repouso. Sem nova entrada, o golpe volta ao repouso após sua própria recuperação.

## 4. Acerto em inimigo

- O inimigo pisca **vermelho chapado (1 quadro) → branco chapado (1 quadro)**.
- Uma **estrela de impacto** branca com anel aparece no ponto de contato.
- **Pausa de impacto** curta (~50–100 ms em que nada muda).
- **Número de dano** acima do inimigo (~0,8 s); o primeiro aparece em branco e depois avermelha.
- **Barra de vida** do inimigo só aparece depois do primeiro dano, com o dano recente em branco antes de drenar.
- Recuo leve do inimigo.

## 5. Morte de inimigo

1. O sprite fica com **silhueta rosada/pálida parada** (~0,3–0,35 s).
2. Fica cinza e vira **nuvem branca** (~0,15 s).
3. Vira **poeira cinza com detritos** (~0,4 s).
4. O **loot salta** do ponto da morte (orbes/itens que quicam e ficam no chão).

## 6. Inimigos vistos (masmorra 1)

- **Torreta**: fixa. **Telegrafa** brilhando em ciano cada vez mais forte por ~0,3 s e então dispara um projétil reto na direção do herói. Morre com 3 golpes.
- **Pote/cuspidor**: fixo. Cospe projéteis em arco que caem em áreas. Morre com ~5 golpes de 25.
- Projéteis pequenos e brilhantes, lentos o bastante para serem esquivados com rolamento.

## 7. Dano no herói e HUD

- Barra de vida no topo esquerdo, ao lado do ícone de coração. O dano recebido aparece em **branco** e drena, e um **número vermelho** ("−11") aparece sobre a barra.
- HUD: bolsa/ouro (topo esquerdo); botões de ação no topo direito (Espaço rolar, E poção, Z trocar arma, J/K ataques, I mochila com contador "0/20"); minimapa embaixo à esquerda (M); pingente embaixo à direita (L).

## 8. Poção (E)

O herói fica parado ~0,75 s: tira o frasco (~0,23 s), bebe e solta partículas vermelhas pela cabeça. A cura entra ao final.

## 9. Masmorra

- **Salas do tamanho da tela**; a câmera fica fixa por sala. Na vila, a câmera segue com **zona morta** e alcança suavemente.
- Portas nos lados; ao entrar numa sala com inimigos, **as portas se fecham** até a sala ser limpa.
- A primeira sala do andar é segura (vazia).
- Fim de expedição: tela com trilha de andares (3 andares + chefe), itens trazidos e inimigos derrotados com retratos.
- Pingente de retorno: **segurar ~1,8 s**, depois um portal verde envolve o herói. Custa ouro.

## 10. Menu de inventário (I)

- O livro **sobe de baixo** com leve rotação, em **~0,2 s**. O mundo escurece, mas **não pausa**.
- Abas no topo com Q/E (4 abas). A aba ativa é destacada e mostra o rótulo.
- Página esquerda: linha de 5 espaços especiais, grade de 5×3 da mochila, pingente e carteira.
- Página direita: dois conjuntos de arma (troca com Z), capacete/peitoral/botas, acessórios/poção, retrato animado do herói e lingueta lateral com atributos (vida, ataque, defesa, velocidade).
- Cursor de quatro cantos; barra inferior com comandos contextuais (pegar, voltar, fechar, equipar rápido, organizar).
- Interação no mundo: balão "J + ação" ao lado do objeto (Abrir, Ler, Entrar, Sair).

## 11. Adaptação para Estandartes da Aurora

- Reproduzir **tempos, fases, regras e feedback** acima com arte, interface e nomes próprios. Layouts, sprites e ícones não devem ser cópias.
- Foco inicial: **masmorras por salas**, sem a loja.
- MMO: o menu não pausa o mundo (como na referência). Salas trancadas e loot passam a ser estado do servidor quando houver multiplayer.
