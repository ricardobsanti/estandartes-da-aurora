# Polimento de gameplay — 0.25.1

Revisão de 6 de dezembro de 2026. Sala atual: `/isometrico/sala.html`. Expedição de cinco salas: `/isometrico/`. O trabalho preserva a composição visual e a câmera fixa. Não converte a expedição para a nova sala.

## Ajustes entregues

- **Direção:** golpes, Sopro Boreal e defesa acompanham o vetor de movimento, inclusive na diagonal e depois de soltar o controle. O arco de defesa e o rastro da estocada acompanham essa direção. Os sprites do personagem continuam com as vistas existentes.
- **Resposta:** habilidades aceitam antecipação de até 240 ms. Um comando durante a pausa de impacto é preservado; a habilidade só cancela a recuperação depois da janela de contato do ataque. A esquiva tem prioridade. Comandos antigos expiram; sofrer dano limpa ações pendentes.
- **Perseguição:** ecos procuram rotas ao redor dos objetos. A grade usa as colisões da sala e uma margem de um pixel para evitar travamento em quinas; peças quebradas invalidam a rota. Não iniciam bote através de obstáculo sólido.
- **Leitura do combate:** a sala isométrica mostra a faixa do bote e a linha de mira da sentinela em pixels. A sentinela fixa a mira nos últimos 30% da preparação. Na expedição anterior, permanecem os avisos visuais já existentes; a mudança de mira e a navegação são compartilhadas.
- **Pausa:** Esc e botão de pausa; perda de foco pausa sem retomar automaticamente. Consultar o diário pausa a simulação, incluindo inimigos, projéteis e recargas. Usar tônico pelo diário fecha o livro e inicia a animação de consumo.
- **Entrada e reinício:** perder foco libera movimento e defesa; desconectar controle libera botões mantidos; joystick trata perda de captura. Reiniciar limpa avisos e efeitos antigos e cancela o encerramento atrasado de uma morte anterior. Novo encontro da sala começa em estado neutro. A opção de movimento reduzido é sincronizada com o cenário.

As correções de simulação e entrada são compartilhadas com a masmorra e a expedição anterior. A decoração, os livros, as pequenas poças e a ausência de buracos foram preservados.

## Verificação

- `npm test`: **72 testes aprovados**, oito novos cobrindo antecipação, expiração, prioridade da esquiva, mira diagonal, rotas, obstáculos e mira da sentinela.
- `npm run check`: sintaxe aprovada.
- `npm run test:gameplay`: pausa manual e pelo diário, perda de foco com teclado/mouse, desconexão de controle simulada, tônico, avisos desenhados, reinício durante a morte, toque e compatibilidade da expedição; sem erros de navegador.
- `npm run test:iso-room`: movimento, colisão, iluminação, livro, baú, habilidades e toque; aprovado.
- `npm run test:iso-adventure`: cinco salas conectadas, passagens e pontos de entrada livres, três encontros, recompensas e portal final; aprovado.
- Capturas e relatórios locais: `art/gameplay-0251/` e `art/iso-025/` (ignorados pelo Git).

Os testes de encontros usam cenários controlados e dano programático para verificar o fluxo; não equivalem a uma campanha concluída manualmente. Celular foi emulado no Edge. Controle físico e desempenho no celular real ainda precisam de avaliação. Não houve publicação ou commit nesta revisão.

## Considerações para a próxima etapa

1. **Som e impacto.** A masmorra não tem uma camada de som de combate nesses módulos. Preparar sons próprios para passos, ataques, aparos, coleta e ambiente deve dar presença às ações. Priorizar esse feedback antes de acrescentar mais efeitos visuais.
2. **Variedade de encontros.** Atualmente há perseguidor e sentinela. Um inimigo que controla área e um miniboss com duas fases criariam decisões de posicionamento. Combinar poucos papéis bem definidos em encontros curtos, evitando apenas aumentar vida e dano.
3. **Recompensas que mudam a jogabilidade.** As armas já variam ritmo, alcance e dano, mas os encontros usam as mesmas habilidades. Oferecer uma escolha de melhoria por trecho — por exemplo, alcance do gelo ou efeito do giro — e mostrar claramente sua consequência.
4. **Interface móvel e animação.** A captura em 915×412 mostra os botões ocupando uma parte grande da lateral da arena. Ajustar tamanho e posição, testar com os dedos no aparelho real e avaliar equipar apenas duas habilidades por vez. Produzir poses diagonais próprias para que o sprite corresponda melhor à mira contínua.
5. **Uma jornada completa.** O Arquivo ainda é uma sala de avaliação, com início de combate manual. Conectar exploração, encontro, escolha de recompensa e saída com objetivo claro antes de ampliar o número de salas ou voltar a mudar a direção artística.
