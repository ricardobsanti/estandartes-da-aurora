# Mapa — 0.40.4

O minimapa mantém a sala atual no centro e mostra no máximo as quatro salas vizinhas cardinais já visitadas. Salas diagonais, distantes e ainda não exploradas ficam ocultas. As conexões desenhadas correspondem às portas e travessias reais da expedição sorteada.

Pausa → Mapa abre o caderno com a trilha explorada inteira. Salas ainda não visitadas, inclusive segredos, não são reveladas. Esc, B do controle ou o botão Voltar à pausa fecham o mapa e retornam à pausa. O tempo da simulação permanece congelado. A aba Mapa do diário também usa a trilha explorada completa.

Validação: regras de exploração e conexões em testes unitários; fluxo nos três capítulos em navegador, com teclado, mouse e botão B emulado. O teste confere o congelamento do tempo e a restauração do foco na pausa.
