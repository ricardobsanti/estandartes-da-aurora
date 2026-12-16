# Entre-Véus — estudo de mecânica e apresentação

**Registro histórico:** estudo rejeitado pelo usuário em 25/11/2026. A execução, o botão e a tecla de alternância foram removidos na versão 0.20. Os links e instruções abaixo descrevem o experimento anterior e não representam a versão atual.

25/11/2026. Pedido: estudar novas mecânicas e uma identidade de gameplay que misture o isométrico com a apresentação inicial, preservando pixel art.

## Hipótese

A mudança de perspectiva deve ajudar o jogador a descobrir ou decidir algo. Profundidade e atmosfera no isométrico; leitura do chão, dos símbolos e das relações espaciais na visão de cima. O jogador alterna o olhar sobre a mesma sala, com a mesma posição, vida, inventário, inimigos e colisões.

Isso permite testar uma identidade própria para Estandartes da Aurora sem descartar a implementação atual. É uma hipótese de design, sujeita à avaliação jogando.

## Protótipo implementado

Abrir `/isometrico/?hibrido=1`. A versão principal em `/isometrico/` permanece independente.

1. Entrar na Vigília e apertar **V**, ou tocar no botão de perspectiva.
2. A câmera passa à visão de cima por uma transição em faixas de pixels.
3. Três marcas no piso ficam visíveis. Passar por cima delas ativa os selos.
4. Voltar ao isométrico materializa um baú em um ponto livre da Vigília.

O baú é criado uma única vez. Alternar a visão não duplica itens e não reinicia a sala. Movimento e mira continuam relativos à tela; o gesto de câmera é recusado durante golpe, rolamento, uso de tônico, morte ou especial, para preservar a leitura da ação. O diário e a conclusão da jornada também bloqueiam a alternância.

O estudo usa o mesmo combate nas duas vistas e não implementa ainda regras de combate exclusivas para cada perspectiva. A apresentação da visão de cima é preliminar. A coleta dos três selos é apenas uma primeira hipótese de exploração; não define uma campanha inteira de puzzles.

## Referências e leitura aplicada

| Referência | Evidência consultada | Aplicação ao nosso estudo |
| --- | --- | --- |
| [FEZ — apresentação oficial na Steam](https://store.steampowered.com/app/224760/FEZ/) | A perspectiva conecta sua apresentação bidimensional a um mundo tridimensional. | Mudar o olhar pode revelar relações que antes não eram legíveis. Não copiar a rotação ou estrutura de plataforma. |
| [Monument Valley — ustwo](https://ustwogames.co.uk/our-games/monument-valley/) | Arquitetura e geometria impossível participam da exploração. | Fazer o cenário comunicar uma mecânica; não usá-lo apenas como fundo. O protótipo não altera a topologia física por ilusão de câmera. |
| [TUNIC — apresentação oficial na Steam](https://store.steampowered.com/app/553420/TUNIC/) | A exploração combina segredos com a reconstrução de conhecimento pelo manual. | Recompensar a compreensão do lugar. Os selos são descobertos no mundo em vez de uma lista de objetivos fora dele. |
| Moonlighter instalado, capturas e sprites locais | Ritmo de ações, leitura clara de personagens/objetos e arte em resolução nativa. | Conservar o combate responsivo e a coerência dos pixels durante a experiência de câmera. |

As aplicações acima são propostas nossas a partir dessas referências, não alegações de que estes jogos implementem a mesma mecânica do protótipo.

## Próximas hipóteses, ainda não implementadas

| Mecânica | Experiência desejada | Questão a testar |
| --- | --- | --- |
| Estandartes táticos | Plantar um estandarte muda a relação do grupo com uma área: defesa, revelação ou ataque. | O jogador toma uma decisão interessante de posição ou só mantém um bônus ativo? |
| Vestígios do combate | Fissuras e marcas de impacto revelam trechos de símbolos e pequenas histórias no chão. | O efeito ajuda a ler a luta sem poluir a tela? |
| Arquitetura com função | Correntes, pilares e altares participam de encontros e atalhos, com consequências visíveis. | A mudança gera uma rota e uma escolha compreensíveis, sem colisões surpreendentes? |
| Pistas entre ambientes | Um símbolo visto em uma perspectiva ensina a reconhecer um segredo em outra sala. | O jogador entende a relação sem precisar de uma explicação longa? |

Prioridade sugerida depois deste teste: escolher uma interação de estandarte e um encontro que a utilize. Evitar expandir sistemas antes de avaliar se a alternância de perspectiva é confortável, útil e divertida.

## Validação e limites

`test:hybrid` verifica troca de câmera sem mover o herói ou alterar vida/carteira, movimento por teclado nas duas vistas, selos ativos somente na vista correta, recompensa única em posição livre, independência da versão principal e botão no celular emulado. A conclusão dos selos usa posições controladas; o teste não representa uma campanha manual completa.

Capturas e relatório: `art/iso-18/hybrid-*.png` e `hybrid-report.json`. Não houve teste em celular físico nem implementação de servidor MMO nesta experiência.
