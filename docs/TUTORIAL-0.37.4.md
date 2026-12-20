# Guia da Travessia — 0.37.4

Tutorial gradual para as primeiras telas, com avisos em pixel art atribuídos à Iara. Mostra um comando por vez, sem interromper o jogo ou exigir ações para abrir portas.

## Quando as dicas aparecem

- **Pátio:** movimento e conversa com Iara, após a chegada. A dica de movimento é concluída por passos reais; tocar no chão também conta no celular.
- **Arquivo e primeiras salas:** ataque, interação, diário, rolamento, combo de três golpes, guarda/aparo, corrida com dash e pausa. O combo e a defesa são introduzidos conforme surgem encontros; prática de diário/corrida aparece em salas livres de inimigos.
- **Condições de combate:** tônico somente com vida reduzida e item disponível; Alvorada somente com a energia cheia. Esses avisos ganham prioridade sobre uma dica de prática.
- **Progressão:** gasto do primeiro ponto quando disponível; Brasa e Gelo somente após aprender cada habilidade. Brasa explica deslocamento durante o giro.
- **Jardins de Vidro:** pulo e travessia para plataformas elevadas.

A execução de uma ação conclui automaticamente sua dica. É possível aceitar com **Entendi** ou ocultar no **×**. Uma dica ignorada sai após dez segundos e pode voltar na sala seguinte. Diálogos, pausa, transição de sala e diário ocultam os avisos e suspendem seu tempo.

## Dispositivos

Os comandos acompanham o dispositivo ativo, inclusive a troca Xbox/PlayStation durante uma dica. Teclado usa as teclas do jogo. O toque usa os nomes dos botões da tela e texto reduzido em telas baixas, com o cartão acima do joystick.

## Persistência e revisão

Dicas concluídas e ativação ficam em `estandartes-tutorial:v1`, separado do save da campanha. Não alteram mochila, habilidades, pontos ou capítulos. Saves que já concluíram um capítulo não recebem novamente os avisos básicos ao atualizar.

- No Pátio: **Pausa → Rever dicas de comandos**.
- Na dungeon: **Pausa → Controles → Rever dicas de comandos**.
- As duas pausas oferecem **Dicas de comandos: ligadas/desligadas**.

Rever reinicia apenas as dicas. Os avisos contextuais continuam aguardando a condição necessária, como aprender a habilidade ou estar nos Jardins.

## Verificação

- `npm test`: 140 testes, incluindo contexto, reconhecimento de ações, persistência independente, armazenamento indisponível, prioridade de cura e ausência de habilidades ainda bloqueadas.
- `npm run check`: verificação de sintaxe dos módulos ativos.
- `npm run test:tutorial`: percurso no Pátio e nas salas, teclado, Xbox e PlayStation emulados, toque em 844×390, pausa, revisão e persistência.
- Regressões: `npm run test:web-current` e `npm run test:combat-polish`.

Validação automatizada no Edge. Controles e celular físicos continuam dependendo de conferência manual.
