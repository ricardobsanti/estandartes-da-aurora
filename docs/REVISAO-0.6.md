# Revisão 0.6 — diário e resposta de combate

Esta revisão responde ao pedido de usar Moonlighter como referência principal de menus e melhorar movimento e animação. A implementação continua sendo uma cena solo para aprovação; não é o MMO completo.

## Menus reconstruídos

O diário tem fundo de livro original, tipografia Pixelify Sans, quatro abas e transições de abertura, fechamento e troca de página. Mochila de vinte espaços com seleção, descrição, raridade, organização, arraste e movimentação por destino. Equipar troca o item da mochila pelo equipamento anterior, sem destruir ou duplicar itens. Arma, traje e talismã afetam ataque, defesa e recuperação de energia. A ficha mostra o personagem animado, equipamento e atributos. Jornada registra os três ecos e a ativação do cristal. Opções reutiliza aproximação da câmera, redução de movimento e reinício da cena.

Teclado: B/I para mochila, C para personagem, J para jornada, setas para selecionar, Enter para usar/equipar e Esc para fechar. O foco fica no diário durante sua abertura e o movimento do herói é interrompido. No celular, seleção, ações e abas funcionam por toque; o botão “Mover item” oferece uma alternativa ao arraste.

## Movimento e animações

Trinta e seis quadros novos: seis de golpe e seis de esquiva para frente, costas e perfil; o lado esquerdo usa espelhamento. Golpes respeitam a direção da mira, sem virar o herói para a frente. Combinação de três golpes com janelas de preparação, impacto e recuperação; entrada antecipada permite encadear o próximo golpe. O terceiro golpe tem maior alcance e dano.

Esquiva com corpo recolhido e duração de 0,36 s, velocidade variável, invulnerabilidade curta, cancelamento do ataque e colisão varrida. Shift ou 2 no PC. Caminhada com resposta inicial curta, parada imediata ao soltar e ciclo por distância; diagonais mantêm velocidade normalizada. Impactos têm pausa breve, pequeno recuo do inimigo e efeito de câmera respeitando a opção de redução de movimentos.

## Referência efetivamente consultada

A base de inventário da instalação de Moonlighter foi examinada em cópia local de estudo. Metadados de inventário indicaram transições de aproximadamente 0,1667 s, usadas como referência de ritmo. Foi ampliado o inventário de clipes de caminhada e combate, com nomes e durações registrados em `C:\Projetos\Moonlighter-Analise`. Há clipes de objetos diferentes com nomes genéricos iguais; essas amostras não foram apresentadas como prova da velocidade exata de Will.

Os recursos de Moonlighter não entram no build. Livro e folhas de ação foram gerados com Imagegen para o projeto e preparados em `dist/santuario/assets/journal-book.png` e `actions.png`. Os prompts foram registrados em `docs/REVISAO-0.6-PROMPTS.json`. Pixelify Sans veio do repositório oficial Google Fonts; licença OFL incluída em `dist/assets/fonts`.

## Verificação e limites

Testes de conservação de itens, equipamento, mochila cheia e quantidades. Teste de navegador com mouse, teclado, arraste, abas, atributos e ataque/esquiva direcionais. Layout e interação por toque verificados em emulação de celular. O aparelho antes conectado já não estava disponível por ADB nesta revisão; o novo diário não foi testado fisicamente nele.

A mochila e o progresso desta cena permanecem apenas na sessão; recarregar ou reiniciar volta ao estado inicial. Armaduras e armas alteram atributos, mas não trocam a aparência do sprite nesta fase. A loja, fabricação, economia e o conjunto integral de sistemas de Moonlighter/GUIDUS ONE não estão implementados. A aprovação visual, a progressão completa de classes e o servidor multiplayer continuam pendentes.
