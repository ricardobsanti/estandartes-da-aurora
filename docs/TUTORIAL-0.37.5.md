# Tutorial em diálogo com Iara — 0.37.5

Substitui os cartões laterais da 0.37.4 por conversas no mesmo estilo da apresentação da Iara: retrato animado, pergaminho, moldura em pixel art e texto dirigido à Aurora. O estilo é compartilhado em `dist/mentor-dialog.css` com o diálogo original.

## Explicação e prática

1. Quando uma explicação fica disponível, aguarda o fim de um golpe, salto ou outra ação em curso.
2. Abre o diálogo e congela o cenário. Aurora, inimigos, projéteis, efeitos, câmera e relógio da simulação permanecem no mesmo estado. O Pátio também suspende seu desenho. Apenas o retrato e os controles do diálogo continuam ativos.
3. **Continuar** fecha a conversa e retoma a partida para praticar. A explicação não avança sozinha por tempo.
4. Confirmar a leitura não marca o comando como executado. A prática continua sendo reconhecida pela ação real. A mesma explicação não abre repetidamente enquanto o jogador tenta.

Teclado: Enter, Espaço ou Esc continuam o diálogo; Tab navega entre os botões. No controle, A / ✕ confirma e B / ○ volta ao jogo. Toque usa o botão Continuar. O comando exibido acompanha teclado, Xbox, PlayStation e toque.

As entradas mantidas durante a conversa são descartadas até a liberação, evitando que confirmar também faça Aurora rolar, atacar ou sair andando. A música fica mais baixa durante a explicação.

## Save e opções

O tutorial mantém a chave independente `estandartes-tutorial:v1`, acrescentando a lista de explicações confirmadas. Saves anteriores continuam válidos. Rever as dicas limpa apenas o progresso do tutorial, sem alterar capítulos, equipamentos ou pontos. Ocultar dicas segue disponível no diálogo e nas pausas.

## Verificação

- 143 testes de lógica, incluindo distinção entre explicar e praticar, migração e persistência das explicações.
- Sintaxe dos módulos ativos.
- Navegador: igualdade do quadro do Pátio e do estado/canvas da dungeon durante o diálogo; bloqueio de ataques e diário; confirmação com botão e analógico mantidos; retomada da simulação; prática real; retrato e moldura compartilhados; revisão, desativação e persistência.
- Teclado, Xbox/PlayStation emulados e toque em 844×390.
- Regressões de reciclagem, dash, combos, Brasa, Gelo, árvore e menus.

Validação automatizada no Edge. Controle e celular físicos ainda exigem conferência manual.
