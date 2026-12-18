# Estandartes da Aurora

RPG indie de fantasia em pixel art para navegador, com suporte a PC e celular em paisagem. Versão atual no código: **0.36.3**. Iara recebe Aurora com o Manto da Travessia antes da primeira expedição. O prólogo tem trilha própria. O portal inicia a expedição diretamente. Use V, B no Xbox ou o botão de salto para atravessar ondas pelos Jardins de Vidro. Os livros próximos podem ser clicados ou lidos com F, A ou LS.

**Controle Xbox** — conecte o controle e pressione um botão na página para ativá-lo. Use o analógico esquerdo para mover, A para confirmar nos menus e B para voltar. No Pátio, A interage com a estação próxima e o direcional permite escolher uma estação. Em combate, X ataca, A rola, LB defende, B pula, LT bebe tônico e RB usa Alvorada. LS interage, Y ou View abre o Diário e Menu (☰) pausa. RT e RS usam as técnicas aprendidas. O painel Controles do capítulo mostra todos os atalhos.

Depois do Vigia, o portal de Kalandra abre os **Jardins de Vidro**, Capítulo II. São dez salas em pixel art isométrica, incluindo dois esconderijos elevados com baús, uma travessia de seiva em plataforma móvel, flores que liberam pólen e placas que respondem à aterrissagem. Nas plataformas, aguarde o deque parar no ponto de embarque antes de saltar. O Espinheiro e a Esporeira guardam a passagem para o Regente das Raízes, que muda de forma em três fases. A Lança de Espinho, o Pingente de Orvalho e o Manto de Casca-Viva são equipáveis. Um segundo pergaminho concede mais um ponto de habilidade e o portal leva Aurora de volta ao Pátio.

O Vigia do Selo passa de guardião de bronze a ídolo cindido e, enfim, expõe o coração do Selo. Cada forma tem poses próprias de carga, impacto e transição. Os contornos das criaturas do Capítulo I foram suavizados na escala nativa do jogo.

O Cascudo, a Mariposa, o Ninho e a Larva ganharam sprites originais com novos contornos, materiais e poses de ataque. O diário usa os mesmos quadros do jogo.

A entrada do jogo apresenta Aurora, estudante do ensino médio na Terra, numa introdução cinematográfica em tela cheia (quadrinho animado com câmera, balões, onomatopeias, partículas e som próprio; toque avança, segurar pula), seguindo o [design da Introdução e do Lobby](docs/INTRO-E-LOBBY.md). No fim, a imagem se quebra em pixels e Aurora se levanta no centro do Pátio da Travessia, o Lobby de Kalandra, já jogável e com trilha própria. O Pátio (0.31) é uma ilha flutuante em tela cheia, com HUD de jogo, objetivos, aurora boreal, partículas e som ambiente que acompanha Aurora; as estações abrem painéis que surgem da borda da tela. Ali ficam a Forja (arma e traje), a Mesa de Encantamentos (runas de fogo, gelo e passivas) e a Incubadora (ovos encontrados nos capítulos). Ao concluir um capítulo, Aurora volta sozinha ao Pátio. A jornada é salva no navegador.

O [Capítulo I — Arquivo das Marés (0.32)](docs/CAPITULO-I-0.32.md) é uma masmorra completa de sete salas: a Galeria Alagada (a maré sobe e desce e a água atrasa os passos), o Salão das Lanternas (sala escura, selada até Aurora acender os quatro braseiros), o Viveiro de Coral (ninhos que geram larvas), o Corredor das Lanças (armadilhas em onda), o Cofre da Maré (refúgio com fonte que cura uma vez) e o Santuário do Selo, onde o Vigia do Selo luta em três fases, invoca aliados e solta ondas de choque. Quatro criaturas novas — Cascudo, Mariposa, Ninho e Larva — têm comportamentos, sons e verbetes próprios. Vencido o Vigia, o pergaminho ensina Giro da Brasa ou Sopro Boreal e um portal leva Aurora de volta a Kalandra. O capítulo tem tela de título e pausa em estilo de jogo, com as opções Controles (teclado, controle e toque) e Som, e trilha, ambiente e efeitos CC0 escolhidos a dedo.

A entrada do jogo abre o [Arquivo das Marés](dist/isometrico/sala.html) em projeção isométrica. O herói ganha novas poses e rastros em combate. Os Ecos armam o bote, saltam e aterrissam, enquanto a Sentinela articula as placas de pedra ao carregar e disparar. Passos levantam pó, poças respondem com ondulações e a vegetação se inclina à passagem.

A revisão visual 0.26 traz vitrais, luz, vegetação, mobiliário, arcadas e inscrições em pixel art ao [Arquivo das Marés](dist/isometrico/sala.html). A [expedição](dist/isometrico/index.html) mantém suas cinco salas e ganha pisos, estandartes e objetos próprios de cada ambiente. As duas entradas exibem o cenário animado na abertura. Para jogar, use o servidor local com `npm run dev` e abra [a sala](http://127.0.0.1:4173/isometrico/sala.html) ou [as criptas](http://127.0.0.1:4173/isometrico/).

O [polimento de gameplay 0.25.1](docs/GAMEPLAY-0.25.1.md) melhora a direção dos golpes, a resposta das habilidades, a perseguição dos inimigos e as pausas. A sala isométrica mostra avisos de ataque no chão. O diário pausa a ação; Esc ou o botão de pausa permite interromper e retomar o jogo.

A [sala de avaliação isométrica 0.25](docs/SALA-ISOMETRICA-0.25.md) está em `/isometrico/sala.html`: Arquivo das Marés, com arquitetura, pisos, luzes, sombras, baú e livro preparados para uma única projeção 2:1. A expedição de cinco salas continua em `/isometrico/`. A sala serve para avaliar o acabamento antes de converter a expedição inteira; não há botão para alternar a câmera.

A [revisão 0.24](docs/RETORNO-E-REGISTROS-0.24.md) restaura o visual da 0.22 e retira a roupagem da 0.23 da execução. Preserva o piso, as paredes e o enquadramento anterior, com mais luz, partículas e detalhes. Enfeites reconhecíveis do Moonlighter foram substituídos por desenhos próprios; os livros agora podem ser lidos com F ou pelo botão de toque e guardam registros no diário da expedição.

A [revisão 0.23](docs/CENARIOS-OTHERWORLD-0.23.md), baseada no estudo de Otherworld Legends, foi rejeitada pelo usuário e retirada do jogo na 0.24. O estudo e os arquivos permanecem como histórico; `vespera-scene.js` não é carregado.

A [revisão 0.22](docs/COMBATE-NONSTOP2-0.22.md) adapta o estudo de combate do Nonstop 2: Q usa Giro da Brasa, R usa Sopro Boreal e K mantém Alvorada. Armas têm ritmos próprios, as habilidades mostram recarga e a névoa foi restaurada na cena nativa.

A [revisão 0.21](docs/POLIMENTO-0.21.md) remove os seis buracos e suas colisões, termina as passagens com piso e alvenaria, ajusta o apoio dos objetos no chão e reduz detalhes soltos. Mantém a câmera fixa e os recursos em pixel art da revisão 0.20.

A [revisão 0.20](docs/CENARIO-MOONLIGHTER-0.20.md) retira Entre-Véus e a alternância de câmera. A cena principal passa a usar 33 recursos nativos do Moonlighter instalado, numa vista fixa em três quartos: piso contínuo, paredes, portas, fontes, rochas, vegetação e objetos. A simulação, inventário e progressão continuam no código de Estandartes da Aurora. Entrada: `/isometrico/` (URL mantida para compatibilidade).

A [revisão visual 0.15](docs/ISOMETRICO-0.15.md) registra a antiga expedição isométrica com arte de MRPI. A entrada principal em `/isometrico/` tem cinco salas conectadas e três encontros de combate. Desde a revisão 0.20, os parâmetros antigos `camara` e `expedicao` também carregam a cena atual. A versão anterior vista de cima permanece em `/masmorra/`.

A [revisão 0.16](docs/ACABAMENTO-0.16.md) refaz os buracos, poças, desenhos dos loots e os estados do baú, além de mover as mensagens de coleta para a interface em alta resolução.

A [revisão 0.17](docs/COMPOSICAO-0.17.md) reduz a água a cinco pequenas poças fora da base dos móveis, coloca a fonte sobre piso seco, integra nova arte do baú e unifica avisos e nomes das passagens com a fonte pixelada dos controles.

A [revisão 0.18](docs/PIXEL-ART-0.18.md) substitui o baú gerado pelos sprites nativos do baú de ferro do Moonlighter instalado, conforme pedido explícito, com seis quadros e sem reamostragem. Acrescenta detalhes em pixel art às cinco salas e remove o desfoque do cenário.

O [estudo Entre-Véus 0.19](docs/ESTUDO-HIBRIDO-0.19.md) foi rejeitado e removido da execução na 0.20. A tecla V e o parâmetro `hibrido` não ativam outro modo.

A [revisão 0.11](docs/CRIPTA-0.11.md) substitui a moldura reta das laterais e da parede inferior por alvenaria com faces, coroamento irregular e apoios de pedra. O piso e a paleta foram revistos para reduzir repetição e excesso de cores.

A [revisão anterior 0.10](docs/CRIPTA-0.10.md) introduziu revestimentos, infiltrações, vegetação animada, insetos e pegadas molhadas. Seus mosaicos e tapetes dominantes foram retirados da composição na revisão 0.11.

A cena atual é a masmorra **Bastião Submerso**, com salas, combate, defesa/aparo, corrida, loot e diário. A revisão 0.9 enriquece a cripta com arquitetura própria, lajes, luz ambiente, água e efeitos em pixel art. O servidor MMO e o progresso compartilhado ainda não estão implementados. O Santuário das Brasas permanece disponível como protótipo anterior.

Na expedição isométrica: WASD move, J ataca, Espaço rola (segurar permite correr), L/botão direito defende/apara, E usa tônico, K usa Alvorada e I abre o diário. Celular usa joystick e botões. Consulte [a revisão visual 0.9](docs/CRIPTA-0.9.md).

## Direção obrigatória

**Moonlighter, instalado no notebook de desenvolvimento, é a referência prática principal para mecânicas, movimentação, animações, combate, esquiva e menus. Uma semelhança apenas visual não satisfaz o requisito.** Os comportamentos e tempos de ação devem ser estudados e reimplementados com recursos próprios, adaptando-os ao MMO. Esse requisito ainda não está concluído.

GUIDUS ONE é referência complementar de ação e pixel art; ARCMMO e Ragnarok orientam os sistemas sociais, classes e progressão. Manter teclado/mouse no PC e joystick virtual no celular, ambos em paisagem.

## Som

Música e efeitos do Pátio usam gravações CC0 do OpenGameArt (Kenney, cynicmusic e outros; veja [a origem dos sons](dist/kalandra/sons/ORIGEM.md) e os créditos no jogo), tocadas por Web Audio com reverb de convolução, volumes separados (Música / Efeitos e ambiente, no menu de pausa) e ambiente posicional: fogo da forja, zumbido do portal, cristais e borbulhas ficam mais altos e mudam de lado conforme Aurora anda. Se um arquivo não carregar, o efeito equivalente sintetizado assume.

## Jogar online

A cada envio para `main`, o GitHub Actions testa e publica `dist/` no GitHub Pages (`.github/workflows/pages.yml`). Recursos extraídos de jogos de terceiros (`dist/isometrico/assets/moonlighter/` e `otherworld/`) não são versionados nem publicados; por isso a expedição antiga em `/isometrico/` só funciona localmente. A jornada principal (prólogo → Pátio → Arquivo das Marés) não depende deles.

## Executar

Requer Node.js e npm. Na raiz do repositório:

```sh
npm ci
npm run dev
```

Abrir http://127.0.0.1:4173/ . Não há dependências de produção nem etapa de compilação obrigatória: `dist/` contém o jogo estático.

## Controles

Na expedição: WASD/setas movem em relação à tela; J ataca; Espaço rola (segurar permite correr); L/botão direito defende/apara; E usa tônico; Q usa Giro da Brasa; R usa Sopro Boreal; K usa Alvorada; I abre o diário. No celular, usar joystick e botões de ação, com recarga indicada nos botões Giro e Sopro.

## Verificação

```sh
npm test
npm run check
```

Com o servidor local aberto e Microsoft Edge instalado:

```sh
npm run test:scene
npm run test:journal
npm run test:rendering
```

`test:phone` exige Android conectado, depuração autorizada e encaminhamento Chrome/CDP na porta 9223. O teste físico registrado da revisão 0.5 não substitui a validação do novo diário 0.6 no aparelho.

## Organização e documentação

- `dist/santuario/`: cena atual, arte e diário. Mochila/progresso desta cena duram apenas a sessão.
- `dist/revisao-04.html`: protótipo anterior, com classes, missão e salvamento local; ainda não foi inteiramente integrado à cena atual.
- [GDD](GDD.md): universo, classes e requisitos, incluindo a prioridade de Moonlighter.
- [Relatório completo](RELATORIO-COMPLETO-2026-11-23.md): histórico, ferramentas, referências, testes e pendências.
- [Revisão 0.6](docs/REVISAO-0.6.md): menus e novas animações.
- [Correção 0.5.1](docs/CORRECAO-0.5.1.md): continuidade de renderização.
- [Santuário 0.5](docs/SANTUARIO-0.5.md): direção da cena e controles.
- `tests/` e `tools/`: testes e ferramentas de desenvolvimento.

## Arte e referências

A expedição isométrica 0.15 inclui arte de MRPI / MrPi19. Fontes, seleção e condições originais estão em `dist/isometrico/assets/mrpi/`, com créditos também em `/credits.html`.

A cena atual utiliza arte gerada/preparada para o projeto. Recursos LPC/Wild Boar das revisões anteriores mantêm créditos e licenças junto aos arquivos. Fontes incluem licenças OFL. Consultar `dist/credits.html`, `dist/santuario/credits.html` e os arquivos de atribuição dos recursos.

Os sprites do baú de ferro do Moonlighter foram incorporados por pedido explícito na revisão 0.18; sua origem está registrada em `dist/isometrico/assets/moonlighter/`. APKs, pacotes completos e demais referências privadas de Moonlighter/GUIDUS ONE ficam fora deste projeto. Os estudos locais separados não são necessários para executar o protótipo.
