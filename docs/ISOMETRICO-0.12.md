# Câmara da Vigília — prova isométrica 0.12

O usuário autorizou experimentar uma sala isométrica bem resolvida antes de converter o restante do jogo. A cena está em `/isometrico/`; `/masmorra/` permanece disponível e continua sendo o destino da entrada principal. Não é uma conversão integral do conteúdo nem um MMO.

## Sala e controles

Uma câmara com composição fixa, pilares, sarcófago, altar, urnas e baú. Começa em exploração livre. **Iniciar combate** cria dois ecos e uma sentinela; após limpar a sala, o botão permite repetir. **Recomeçar** restaura a câmara. As regras de combate, loot e diário vêm da base existente. A tentativa mantém seus itens/loot na sessão; reiniciar a sala restaura os valores iniciais.

PC: WASD/setas movem, J/clique ataca, Espaço rola e pode ser segurado para correr, L/botão direito defende/apara, E usa tônico, K usa Alvorada e I abre o diário. Celular: joystick e botões, em paisagem. A mira dos golpes acompanha a direção de olhar/movimento; não foi acrescentada mira livre pelo cursor nesta prova.

## Implementação

- Projeção 2:1, escala 0,70 e sala de 11 × 10 células de 32 unidades. As coordenadas físicas continuam planas; só a apresentação é projetada.
- Movimento de tela convertido pela inversa da projeção. O joystick aponta na direção efetivamente vista, inclusive nas diagonais, com normalização da velocidade no mundo.
- Paredes com cornijas e pilastras que têm topo e duas faces; frente em corte baixo, com redução de opacidade perto do herói. Geometria da parede decorativa ocupa o perímetro sólido existente.
- Oito peças de arte próprias desenhadas para a perspectiva: pilar, pilar quebrado, sarcófago, urnas, altar, braseiro, baú e entulho. A composição usa as peças necessárias à sala; algumas variantes ficam disponíveis no atlas.
- Objetos ordenados por profundidade. Peças altas que encobrem o herói reduzem suavemente a opacidade até aproximadamente 0,27 e recuperam a opacidade quando ele sai.
- Iluminação de tochas com chama animada, sombras de contato, brilho do altar, poças, gotejamento e partículas discretas. Correção do índice de chama em fontes à esquerda, cujas coordenadas projetadas podem ser negativas.
- Aproximação suave de câmera de 3,5% em combate, retorno ao normal e respeito à redução de movimento. Interface e joystick ficam fora da transformação da câmera.
- Ângulos/direções de efeitos são projetados; alturas visuais de números de dano, impactos e cura são preservadas, evitando o deslocamento lateral indevido causado pela conversão direta de um offset vertical em coordenada do chão.

`iso.js` contém projeção e desenho. `art.js` carrega os recortes e desenha os objetos. `trial.js` compõe a sala e controla os botões; `trial.css` adapta a barra de ações. `main.js` recebeu hooks opcionais de carregamento, preparação e redução de movimento, sem ativá-los na versão de cima.

## Arte e limites

Atlas final: `dist/isometrico/assets/crypt-props.png`, gerado com a ferramenta integrada Imagegen, com transparência real. Prompts e proveniência: `ISOMETRICO-0.12-ARTE.json`. A arquitetura é código Canvas próprio. Os materiais dos jogos de referência não foram incorporados como recursos do novo jogo.

**Herói e inimigos ainda usam as folhas de animação atuais, com frente, costas e perfil espelhado. Não foram desenhados novos conjuntos diagonais de personagens.** Essa produção e mais ajustes de oclusão, arte e interação seriam uma próxima etapa caso a perspectiva seja aprovada. Não há andares sobrepostos, escadas com altura física nem navegação 3D.

O modo antigo de expedição isométrica permanece em `/isometrico/?expedicao=1`, com salas conectadas. Ele usa o renderer atualizado; não é uma captura congelada da versão 0.8.

## Verificação

- 43 testes de regras e verificação de sintaxe.
- `test:iso-trial`: uma sala, carga de oito recortes, alinhamento das oito direções, movimento por teclado, colisão na parede, oclusão com o herói em chão livre, diário, início real de combate, acerto por entrada de ataque, zoom/retorno e joystick por eventos CDP em paisagem.
- `test:iso`: modo de expedição, movimento relativo à tela e troca de sala.
- `test:dungeon`: regressão do ciclo da visão anterior, incluindo combate e diário/equipamento.

As configurações controladas do teste posicionam o herói para verificar oclusão e um acerto; não constituem uma campanha jogada manualmente. O teste móvel é emulação, não teste físico. Capturas e relatório ficam em `art/iso-12/`, ignorados pelo Git. A aprovação artística cabe ao usuário.
