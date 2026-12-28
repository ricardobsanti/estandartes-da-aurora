# Estandartes da Aurora

RPG indie de fantasia em pixel art para navegador, com suporte a **PC (teclado/mouse e controles Xbox e PlayStation)** e **celular em paisagem**.

- **Versão atual:** `0.58.0`
- **Execução local:** `npm run dev` → http://127.0.0.1:4173/
- **Publicação:** GitHub Actions testa e publica `dist/` no GitHub Pages (`.github/workflows/pages.yml`).

---

## Atualizações recentes
- **0.58.0** — Segunda sala grande do Capítulo III: a Carvoaria Velha, onde os carvalhos cortados viraram carvão. Três fornos de barro, um deles ainda aceso, a pilha comprida de lenha, a carroça abandonada e uma leira de brasas que parte o pátio ao meio, tudo em cinza e brasa, com troncos queimados no lugar das paredes. No meio da roda de cinza dorme o que parece ser uma tora: é a Serpente-Fornalha, sétimo mini-chefe do jogo, com 145 quadros próprios e quatro golpes. Ela corre pelo chão feito fogo, solta os olhos do corpo, fecha um anel de chamas e, em fúria, bebe os lumes que a Aurora guardou. Com ela vem a Fagulha, um toro que a fogueira esqueceu de terminar, com dois golpes só dela. Peças novas: a Língua de Brasa, que deixa o alvo queimando, e o Manto de Fuligem.

- **0.57.2** — A escolha de habilidade ficou simples, igual às estações do Pátio: uma lista só com o que dá para aprender, uma faixa na opção escolhida, o que ela faz na página ao lado e um único botão. As setas ou o direcional trocam, Enter ou A aprende. Saíram a árvore de elementos e as vagas com "???".

- **0.57.1** — Correção: em algumas partidas o baú do Arquivo das Marés era sorteado sobre o ponto de chegada do portal, e a Aurora ficava presa nele. A chegada agora é reservada em todos os capítulos e, se algum objeto cercar a Aurora, ela se solta ao andar. Depois da fala da Iara, um analógico que não volta ao centro também não trava mais o controle.

- **0.57.0** — Um jogo mais difícil e sem ajuda. Ao entrar na primeira masmorra de um jogo novo, a Aurora ouve a voz da Iara, que se despede: dali em diante ela não pode ajudar em nada. O tutorial, os objetivos do Pátio, as dicas do bestiário e dos registros, a rota do mapa e os avisos de enigma saíram do jogo, e os livros passaram a contar só a história. No combate, os inimigos ganharam postura: golpe leve já não interrompe um ataque, mas acertos seguidos, golpes pesados, técnicas e aparos abrem a guarda por um instante. Algumas criaturas trazem marcas (couraça, vulto, estopim e elo), algumas salas escondem uma segunda leva e, quando a Aurora cai, a sombra dela guarda o que foi recolhido na última sala de combate até ser vencida. O cinto leva no máximo três tônicos, as fontes curam pouco mais da metade da vida e as janelas de aparo, esquiva e tempo certo ficaram mais curtas. Os efeitos das armas foram refeitos: agora se desfazem aos poucos, em vez de sumir de uma vez.

- **0.56.0** — Primeira sala grande do Capítulo III: a Clareira dos Carvalhos, uma mata cortada antes da hora. De um lado, os tocos com os machados ainda cravados, a lanterna esquecida e o último carvalho de pé; do outro, uma roda de cogumelos sob a lua cheia. Entre os dois corre uma ravina com riacho e cachoeira, que só se cruza por dentro de um carvalho tombado e oco. No toco mais alto da roda há um galho quebrado que não é galho: a Mãe-da-Lua, um urutau gigante e mini-chefe de batalha por turnos (139 quadros em pixel art). Ela mergulha com as garras, canta uma nota que passa pela Aurora e volta da mata pelas costas, tapa a lua para atacar no escuro e, enfurecida, vira toco: imóvel, sente só metade dos golpes, guarda cada um na memória e devolve parte de uma vez, a menos que as travas sejam quebradas antes. Monstro novo, o Ouriço-Folha, também no bestiário e nas outras salas da Floresta; registro "O que canta no toco"; golpes, luzes e canto próprios. A saída para a Curva do Rio só abre com a vitória. Nas batalhas por turnos, os monstros da sala que não estão na luta agora saem de cena enquanto ela dura e voltam ao posto no fim. Os monstros comuns deixaram de repetir golpes: cada espécie que acompanha um mini-chefe tem dois só dela, com caminho, ritmo, desenho e som próprios (o cascudo rola em curva, a mariposa sacode o pó das asas, o ouriço some numa toca de folhas e rompe ao lado da Aurora...). Na exploração, o ouriço reveza a rolagem com um leque de folhas afiadas, o espinheiro morde e salta para trás, o caramujo ricocheteia na parede e o escudeiro aguenta golpes leves de frente enquanto prepara a lança. Primeira leva de equipamentos encontrados no caminho: cada mini-chefe deixa uma arma única (Quebra-Casco, Sabre da Maré, Lâmina-Pétala, Espada de Vitral, Lança da Roseira e Pena da Lua) e três salas grandes guardam uma peça no baú (Concha Sonora, Capa da Parreira e Colar de Avelãs). Cada arma muda a cor do rastro, o que se solta da lâmina, o impacto e o som, e as seis novas têm um dom, que vale na exploração e nos turnos; as armas antigas também ganharam efeitos próprios, e a Lança da Chuva passou a ter alcance de lança. Andar de teste: `sala.html?prototipo=clareira`. Os menus do Pátio ficaram mais simples: Forja, Encantos e Incubadora têm uma lista só e um cursor só, a opção escolhida vira uma faixa cheia, as setas (ou o direcional) trocam de opção e Enter (ou A) confirma. O custo, o ganho e o que falta aparecem embaixo da opção marcada; despertar um companheiro e trocar uma runa pedem confirmação. O menu principal também aceita as setas e ganhou "Novo jogo" e "Jogos salvos": são três espaços, cada um com o capítulo, as moedas, os companheiros e a data do último salvamento. Um jogo pode ser excluído, com confirmação, para dar lugar a outro. Quem já jogava encontra o seu progresso no Jogo 1. "Rever cenas" e "Rever prólogo" passaram para a aba Cenas das Opções, no menu principal.

- **0.55.0** — Terceira e última sala grande do Capítulo II: a Antessala do Regente, quartel da antiga guarda dos jardineiros. Uma galeria de armaduras em pedestais e estandartes acompanha o tapete vermelho até o túmulo do comandante; a oeste fica o pátio de armas, ao luar das janelas, e ao sul a armaria, com a mesa de guerra, os bonecos de treino e o nó de raízes que furou o piso. A roseira entrou por baixo e veste as armaduras vazias. Um pedestal está sem dono: o Cavaleiro Roseira, mini-chefe de batalha por turnos (125 quadros em pixel art), espera parado como as outras. Ele investe com a lança, chicoteia com ramos, faz brotar um Jardim de Espinhos que se fecha em gaiola e, enfurecido, jura de novo para levantar os escudeiros caídos com metade da vida, a menos que as travas sejam quebradas antes. Monstro novo, o Escudeiro Vazio, também no bestiário; registro "A guarda que ficou"; golpes e sons próprios. A saída para o coração do jardim só abre com a vitória. Correntes entre os pedestais fecham os vãos atrás das armaduras. Andar de teste: `sala.html?prototipo=guarda`. As técnicas Giro da Brasa e Sopro Boreal foram reanimadas, na batalha e na exploração: um anel de fogo que passa por trás e pela frente da Aurora, e uma nevasca que corre pelo chão, congela o alvo e o estilhaça. A onda da Maré Glacial agora se ergue, arrebenta, vira gelo e escorre como água de verdade, e esse mesmo desenho chegou a toda a água do jogo: poças da maré, riacho e cascatas, a bacia da Cisterna, fontes, tanques, espelhos-d'água e canais dos Jardins, rios e quedas da Floresta. As salas menores também foram repintadas com o acabamento das grandes: fogo dos braseiros e das velas, flores, cogumelos, vasos, redomas, corais, obeliscos, túmulos, borboletas e a rocha das ilhas suspensas.

- **0.54.0** — Segunda sala grande do Capítulo II: a Galeria das Vinhas, uma adega abandonada no meio da colheita. As parreiras ficam na entrada, a prensa e o lagar no meio, os tonéis a sudoeste; um rastro de brilho no chão leva até o pátio, um tampo de tonel iluminado pela luz de um vitral que já não está na parede. Quem o comeu mora ali: o Caracol-Vitral, mini-chefe de batalha por turnos que carrega a janela na casca (126 quadros em pixel art). Ele rola sobre a Aurora, cospe mosto, prende-a numa espiral de luz colorida e se fecha na casca; fechado, sente só metade dos golpes, e quebrar as travas o vira antes que ele estoure em cacos. O Caramujo de Vidro, menor, luta ao lado dele e também aparece nas outras salas do capítulo. Nas batalhas por turnos, os efeitos pintados no chão terminam na mureta da sala, a faixa de aviso dos inimigos acaba na Aurora e os nomes cabem inteiros na escolha do alvo. O que gira em volta de alguém (Escudo de Geada, lumes, véu, carapaça, auras e cacos) agora passa por trás do corpo e volta pela frente. Andar de teste: `sala.html?prototipo=adega`.

- **0.53.0** — Nova pintura e novo som de batalha. Os quatro chefes e os oito monstros comuns dos Capítulos I e II foram repintados em pixel art nativo, com mais quadros, volume e luz própria. A Aurora e a Iara mantêm o desenho original, agora separado em peças: passada de doze quadros com o pé apoiado no chão, capa, cabelo e lanterna ao vento, corrida inclinada e cambalhota refeita, do mergulho ao apoio da mão. O Capítulo II ganha a primeira sala grande, o Grande Orquidário: uma estufa abandonada onde mora a Orquídea Ceifeira, mini-chefe de batalha por turnos que corta com as pétalas em tesoura, salta sobre a Aurora, floresce em lâminas e se fecha em botão para se curar. Golpes, danos, guardas e elementos têm sons em camadas, que mudam conforme a matéria de quem apanha (carne, pedra, casca, madeira ou vidro), e a música cede por um instante a cada impacto.
- **0.52.0** — Companheiros. Cada capítulo concluído rende um ovo adormecido; na Incubadora do Pátio você escolhe o elemento (Fogo, Água, Vento ou Terra) e um dos dois espíritos dele, oito ao todo, e em 45 segundos ele desperta. Durante as expedições, o companheiro segue a Aurora como uma fada de luz e não interfere em nada. Nas batalhas por turnos ele assume a forma verdadeira e tem a própria vez na fila, comandada por você: golpe do elemento, que também quebra travas, apoio ou espera. Os golpes e apoios dele e os apertos no tempo certo enchem o Laço; cheio, ele libera o golpe conjunto, diferente para cada elemento: Ciclone de Brasa, Maré Glacial, Dança do Vendaval e Abalo da Montanha. Cada golpe é uma pequena cena, com quadros, efeitos e sons próprios: a câmera se aproxima de quem ataca e acompanha o impacto; nos conjuntos, tarjas de cinema fecham a tela até o último golpe. Com um companheiro na luta, os inimigos têm 20% a mais de vida.
- **0.51.0** — As salas grandes entram no Capítulo I, que continua com dez salas. A quarta é o Salão das Correntes, com o Ermitão do Arquivo, no lugar do Corredor das Lanças; o Viveiro de Coral mudou para depois dos espelhos. A oitava é a Cisterna Funda, refeita do zero: patamar seco, floresta de colunas quebradas com poças da maré, bacia rasa com um poço e a comporta de bronze, iluminadas por claraboias. No poço mora um mini-chefe novo, a Moreia-Lanterna (119 quadros em pixel art). Ela nunca sai do poço: no bote, encolhe e lança o corpo em arco por cima da mureta até a Aurora. Também cospe jatos de maré e prepara o Clarão do Abismo. A saída de cada sala grande fica selada até o mini-chefe cair, com aviso perto da porta e no mapa. Dois registros novos, um em cada sala, explicam a luta por turnos e as travas. Andares de teste: `sala.html?prototipo=salao` e `?prototipo=cisterna`.
- **0.50.0** — Polimento visual. A batalha por turnos ganhou câmera mais próxima com contornos redesenhados, um novo Ermitão do Arquivo (velho eremita de barba de algas e monóculo, com uma concha espiral escavada como biblioteca, 95 quadros em pixel art) e efeitos próprios para cada golpe (brasa, gelo, luz, tomos, defesa, travas, queda). As salas do jogo receberam uma lente de luz: brilho em volta das fontes, cores por ambiente, reflexos d'água, copa e feixes que se movem. As salas do Capítulo I e o Salão das Correntes foram decorados com objetos do Arquivo, velas acesas e partículas próprias de cada lugar. As quinze salas dos Jardins de Vidro também ganharam cenário próprio: vitrais, viveiros de mudas, redomas, bancada de enxertia, lagos de ninfeias, sarças, cogumelos, luneta e mapa do céu, com borboletas. Na batalha, o menu não muda mais de opção com o mouse parado e as folhas ficam menores em janelas baixas. Cada tela ganhou arquitetura própria: o Salão das Correntes virou a nave de uma biblioteca tomada pelo mar (globo, ossada de baleia, rosácea e farol), as salas dos Capítulos I e II têm arcadas e pisos exclusivos, a Floresta trocou os muros de pedra por paredes de mata viva em 23 cenários, e o Pátio foi redesenhado com a grande árvore, a arcada de glicínias e oficinas novas. O Capítulo I, o Salão das Correntes e o Pátio passaram a um tom escuro, quase de uma cor só por sala, com menos objetos e um único ponto de destaque por parede: a luz dos braseiros, da forja, do cristal e do portal guia o olhar, e personagens e inimigos ficam mais claros que o cenário. Na batalha, o Ermitão ficou com quase metade do tamanho original, a câmera recuou e há mais chão entre todos. O mesmo tom escuro vale agora para os Jardins de Vidro e a Floresta dos Ecos. Velas, tomos, vasos, bancos e canteiros têm corpo: barram a passagem e aparecem na frente ou atrás de quem anda; no Pátio, a Aurora contorna a forja, o portal e os demais objetos. A batalha por turnos ficou mais limpa: arena livre, Ermitão com a concha simplificada, piso iluminado e placas maiores com a espera e as travas de cada inimigo.
- **0.49.0** — Batalha por turnos dos mini-chefes, nas salas grandes. A luta acontece no próprio mapa: quando a Aurora chega à arena, a câmera se aproxima, a Aurora vai para a frente da cena e os inimigos para o fundo, com as bordas escurecidas em pontilhado. Uma folha no canto direito mostra a fila de quem age, com retrato e nome; cada ação da Aurora desconta um turno de todos. Comandos num caderno ao lado da Aurora: Atacar (dois golpes de corte), Técnicas (Giro da Brasa em todos, Sopro Boreal num só, que atrasa a vez dele), Itens (tônico) e Alvorada (luz em todos). Apertar o botão no instante do golpe acerta em cheio; no golpe inimigo, defende metade do dano; apertar cedo demais perde a chance. Golpes fortes levam turnos para sair e mostram travas por tipo de dano (corte, brasa, gelo, luz): quebrar todas interrompe, e cada trava quebrada enfraquece o golpe. O Atacar solta lumes, que reforçam a próxima ação e quebram travas de luz. Primeiro mini-chefe: o Ermitão do Arquivo, um caranguejo-eremita gigante que carrega uma estante de pedra em ruínas, com dois cascudos; metade da vida para baixo, ele se enfurece. Funciona com teclado (Enter, Backspace, L), controle (A, B, RB) e toque. Protótipo em `isometrico/sala.html?prototipo=salao`, na arena do Salão das Correntes.
- **0.48.0** — Primeira etapa das salas grandes, no estilo de exploração de Sea of Stars e sem sair do isométrico. Uma sala pode ter tamanho e portas próprios, e nela a câmera acompanha a Aurora com suavidade, adianta um pouco a visão na direção do passo e para nas bordas da sala. As salas de uma tela continuam com o enquadramento fixo e a mesma arte, conferida pixel a pixel. Paredes, contrafortes, enfeites, escadas das portas, muretas e a quilha flutuante agora se ajustam a qualquer tamanho. Em sala de exploração as portas não trancam, e os inimigos esperam a Aurora chegar perto; o grupo desperta junto. O protótipo fica em `isometrico/sala.html?prototipo=salao`: o Salão das Correntes, com quase cinco telas, vestíbulo, galeria das colunas, corredor das lanças, arena e mirante com fonte e baú. Ainda não entra nos capítulos.
- **0.47.2** — Os menus voltam a mostrar o item escolhido quando se navega pelo controle depois de um clique. O navegador só acendia o destaque depois de teclas, então com o controle as pausas do capítulo e do Pátio, as Opções e os outros menus ficavam sem marca. Agora, enquanto o controle ou o teclado comandam, o item escolhido sempre aparece; nas pausas de papel, o contorno creme que sumia no papel deu lugar ao mesmo destaque do mouse.
- **0.47.1** — As armadilhas de lanças foram redesenhadas. Cada faixa virou um canal de pedra rebaixado, com borda de blocos, cantoneiras de bronze e grade de ferro com rebites. As lanças têm ponta em folha e colar de bronze, e sobem em onda curta pela grade. Na Cisterna Funda o canal tem água: no aviso ela sobe e borbulha pela grade, as cantoneiras acendem em âmbar e as lanças saem respingando. Calhas levam a água da poça central até os canais, e uma bica de pedra com carranca despeja água em cada um. No Corredor das Lanças os poços são secos e soltam faíscas e poeira; as faixas de pedra entre eles viram passarelas seguras. O livro das Expedições ganhou uma virada de página completa: a folha levanta pela borda, gira em torno da lombada com uma leve curvatura, mostra no verso a página nova e pousa do outro lado, com sombreado pontilhado e a sombra da folha no papel. Pular de I para III folheia página por página.
- **0.47.0** — Os capítulos cresceram: o Capítulo I agora tem dez salas, e o Capítulo II, quinze (contando as duas secretas). No meio do Arquivo das Marés fica a Galeria dos Espelhos: golpeie os espelhos para girá-los e leve a luz da lanterna do farol até o selo da porta, enquanto as mariposas tentam cobrir o feixe e acabam se queimando nele. Os sulcos no chão mostram por onde a luz entra e por onde sai. Nos Jardins de Vidro, o Salão do Espectro tem um prisma que divide a luz em rosa, verde e azul, e cada uma das três flores só se abre com a sua própria cor. Salas novas: Cripta dos Vigias, Cisterna Funda, Galeria das Vinhas, Estufa das Esporas, Fonte das Raízes (um refúgio com cura) e Antessala do Regente. Os totens do Capítulo III pedem agora quatro sinais em vez de três. A dificuldade subiu: os monstros têm 10% mais vida e dano no Capítulo I, 20% no II e 30% no III; os chefes ganham 25% a mais de vida, e as últimas salas de cada capítulo trazem um ou dois inimigos a mais.
- **0.46.0** — Um menu só de Opções, no estilo caderno, com abas Som, Controles e Jogo. Ele abre do menu principal, das duas pausas e do diário. Lá ficam música e efeitos em níveis, som ligado/desligado, tela cheia, tremor de tela reduzido e dicas do tutorial, e Q/E ou LB/RB trocam de aba. A tela inicial do estúdio virou um aviso piscando, sem caixa. O combo da Aurora ganhou quadros próprios para cada golpe, nas três vistas. O corte recolhe a espada e deixa um rastro que se desfaz pontilhado. A estocada recua, avança e solta uma agulha de luz. O golpe pesado brilha no alto, passa por cima da cabeça e crava a lâmina no chão, com clarão, faíscas e poeira. Os rastros mudam de cor com runa de brasa ou de gelo. A corrida também ganhou quadros: tronco inclinado, fase de voo e passada mais longa. Os golpes não achatam nem esticam mais o desenho: o agachamento já vem nos quadros.
- **0.45.0** — Menus de jogo, sem texto sobrando. As Expedições viraram um livro: cada capítulo ocupa uma página dupla (foto, guardião, salas, situação e recompensas), as fitas I, II e III marcam onde você está e a página vira com Q/E, setas, LB/RB ou arrastando; ao partir, o livro carimba "Portal aberto". O bestiário ganhou retrato próprio para cada criatura da Floresta e para a sentinela, além de elemento e descrição individuais. Pausas, estações, diário, Controles, Som e o resumo final foram enxugados: títulos curtos, custos como "tem/precisa", nada de legendas, dicas fixas ou opções duplicadas (rever cenas e prólogo ficam só no menu principal). Controles e Som do capítulo e o resumo de fim agora usam o mesmo caderno da pausa.
- **0.44.0** — Nova queda da Aurora. No golpe final a cena congela, ela cambaleia, apoia a mão no chão e fica de joelhos com a cabeça baixa; depois uma faixa de luz desce do capuz aos pés e ela se desfaz em fagulhas douradas que esfriam para o verde-água da aurora, deixando só uma brasa no chão. A lanterna se apaga junto, a tela escurece em volta dela e o resumo abre quando a animação termina (cerca de 2,5 s). Nada gira nem estica: só troca de quadro, pixel inteiro e máscara pontilhada. O Espinheiro (Cap. II) não tem mais o atordoamento reiniciado por golpes seguidos, e o tutorial e o diário explicam que a guarda reduz o dano e quebra se aguentar golpes demais.
- **0.43.0** — Combate mais justo e com mais leitura. A defesa agora reduz o dano em vez de anulá-lo (sempre custa ao menos 1 de vida) e golpes seguidos quebram a guarda, deixando Aurora tonta por meio segundo. A "Esquiva!" (energia e câmera lenta) só vale no começo do rolamento; depois, o rolamento apenas evita o dano. O golpe puxa levemente para o inimigo mais próximo dentro de 35°. A pausa de impacto do combo ficou um pouco mais marcada, e armadilhas ou projéteis devolvidos que ferem inimigos não congelam mais o jogo nem tremem a câmera. A Alvorada passa a crescer com o ataque (40 + 1,6 × ataque). Na Floresta, nenhum atordoamento é reiniciado por golpes seguidos; o javali aguenta golpes leves durante o bote, investe até bater em parede ou árvore e fica tonto; o lobo contorna Aurora antes de saltar; o louva-a-deus emenda um segundo corte; e a vespa sobe e mergulha. O bestiário explica cada um. O tremor de câmera troca de posição no ritmo de 60 Hz também em monitores de 165 Hz.
- **0.42.1** — Revisão de mecânicas e fluidez. Esquiva, poção, técnica e salto apertados um instante antes da hora agora saem assim que possível, também durante o congelamento do impacto. Segurar a defesa não renova mais a janela de aparar, perigos do cenário passam pela defesa e um eco aparado é empurrado para longe de Aurora. Chefes e minichefes não ficam presos em atordoamento; minichefe passa a se chamar assim no jogo; todo inimigo que avança mostra o aviso da investida. Recomeçar e Sair do capítulo pedem confirmação; reciclar equipamento ou item raro também, e o Ovo de Brasa não pode mais ser reciclado. Com a mochila cheia, materiais e ovos deixados no chão ainda chegam ao Pátio. Saves com dados inválidos são corrigidos ao abrir, e um save ilegível é guardado como cópia em vez de perdido. No Pátio, a pausa bloqueia o mapa e as conversas, as setas navegam a pausa e voltar pelo navegador restaura a tela. Filmes podem ser pulados ainda no carregamento. Fluidez no PC: a navegação dos inimigos ficou cerca de 45 vezes mais rápida com os mesmos caminhos; a colisão não aloca memória; o HUD e os botões só mexem na página quando algo muda; árvores, plantas, marcos e criaturas da Floresta são montados no carregamento (cerca de 0,25 s), sem leituras de pixel no meio do jogo.
- **0.42.0** — Ilhas suspensas em todos os capítulos: as salas do Arquivo e dos Jardins agora pendem sobre o vazio, como na Floresta. Embaixo de cada sala há uma quilha de rocha com estratos, estalactites, raízes, heras e fios de água, e gotas se soltam das pontas. Ao fundo, ilhotas distantes (com ruínas no Capítulo I e pequenas estufas no II) flutuam devagar.
- **0.41.4** — Luz em pixel art: brilhos, poças de luz, halos dos braseiros, escuridão do Salão das Lanternas, feixes das janelas, sombras de contato, névoa do fundo e vinhetas de tela trocam o degradê liso por faixas com pontilhado Bayer. Poeira, anéis de aparar, ondas de choque, nova e projéteis passam a ser desenhados pixel a pixel, sem antialiasing.
- **0.41.3** — Baú de ferro com arte própria em pixel art (seis quadros, com a tranca cedendo e a tampa abrindo sobre o tesouro). Ele substitui o último sprite importado que ainda era usado pelos baús e não existia na versão publicada.
- **0.41.2** — Iara ganha retrato ilustrado animado nos diálogos do Pátio e no tutorial: o mesmo rosto do painel do Capítulo I, piscando com os dois olhos juntos e movendo a boca enquanto fala (a duração acompanha o tamanho da fala). No momento de vestir o manto, segue o retrato em sprite.
- **0.41.1** — Fluidez no PC: as fases agora rodam no limite de monitores de 144–165 Hz. O HUD e os objetos estáticos do cenário (selos, braseiros, mesas, muretas, arcos, pontes, totens, trepadeiras) são desenhados uma vez e reaproveitados, e a cachoeira é composta num único envio por quadro, com o mesmo visual. Antes, Arquivo e Jardins ficavam em ~90–100 qps e a pior sala da floresta em 86; agora Arquivo e Jardins ficam em 165 e a floresta entre 125 e 165. O filme de encerramento começa a baixar na sala do chefe e, se ainda estiver carregando, mostra o painel ilustrado em vez de tela preta. O Esc durante o fechamento do diário não é mais engolido. Novas sondas: `npm run test:perf-pc` e `npm run test:perf-rooms`.
- **0.41.0** — Os encerramentos do Capítulo I (Arquivo das Marés, 40,8 s) e do Capítulo II (Jardins de Vidro, 43,6 s) agora são filmes animados por partes sobre os painéis originais: Aurora e Iara conversam com expressões, piscadas nos dois olhos, cabelo e capa ao vento, trilha e efeitos próprios. Legendas e cartão do título desenhados pelo jogo por cima; avançar/pular por toque, teclado e controle; os planos ilustrados continuam para movimento reduzido e como reserva se o vídeo falhar. Reticências das legendas padronizadas (…).
- **0.40.9** — Prólogo agora é um filme animado por partes (26 s, desenho nativo em pixel art, trilha e efeitos próprios): Aurora desperta, a fenda se abre, ela é sugada e chega a Kalandra. Legendas no tempo do filme, avançar/pular por toque, teclado e controle; o roteiro desenhado anterior continua para movimento reduzido e como reserva se o vídeo falhar.
- **0.40.8** — Destino marcável no mapa, trilha azul pelo menor caminho conhecido e sequência numerada. Usa apenas salas visitadas e saídas liberadas no sentido da rota; indica chegada e ausência de caminho, preserva o destino durante a expedição e permite limpar a marcação.

- **0.40.7** — Cadeados fechados e abertos nas ligações do mapa, com traços distintos e detalhes das saídas por direção. Indica bloqueios por puzzle, combate e comportas ainda escoando, incluindo travessias por salto; só entre salas visitadas.

- **0.40.6** — Puzzles pendentes com interrogação âmbar e resolvidos com visto verde, no desenho e no índice do mapa. Estado escrito nos detalhes e legenda no caderno; usa os estados reais dos três capítulos sem revelar salas não visitadas.

- **0.40.5** — Mapa do caderno com índice numerado de salas, nomes completos e seleção sincronizada com o desenho. Ícones pixel art para baús, puzzles e chefes encontrados, com indicação de baús abertos e chefes derrotados; exploração desconhecida permanece oculta.

- **0.40.4** — Minimapa local centrado na sala atual: apenas vizinhas cardinais já visitadas. Opção Mapa na pausa abre o caderno com toda a trilha explorada e mantém o jogo congelado; voltar retorna à pausa. Salas e segredos não visitados ficam ocultos.

- **0.40.3** — Totens de pedra com pictogramas próprios de água, folha e raiz, animações de ativação e resposta ao erro. Polimento por material e estado nos objetos dos três capítulos: pedra, madeira, cerâmica, baús, registros, fontes, braseiros, vegetação e mecanismos; detalhes nas placas e plataformas. [Detalhes](docs/OBJETOS-0.40.3.md).
- **0.40.2** — Grupos de monstros variados por expedição nos três capítulos, com bestiário próprio e limites de ameaça, vida, atiradores, voadores e repetição. Chefes, minibosses e encontros ligados aos puzzles preservados; posições continuam sorteadas com passagens livres. [Detalhes](docs/ENCONTROS-0.40.2.md).
- **0.40.1** — Monstros e baús recebem posições novas em cada expedição dos três capítulos, preservando composição dos combates e recompensas. Pontes, entradas, plataformas e mecanismos ficam livres; baús passam por validação de rotas, e os itens caídos repousam em lugares acessíveis. [Detalhes](docs/POPULACAO-0.40.1.md).
- **0.40.0** — Expedições dos três capítulos embaralham suas salas de exploração a cada nova partida, preservando puzzles, segredos e chefes. Monstros da Floresta contornam obstáculos com direção suave e fila nas pontes; fonte e tenda do Acampamento reposicionadas, com bases e efeitos alinhados. [Detalhes](docs/EXPEDICOES-0.40.0.md).
- **0.39.11** — Colisão ajustada às bases das árvores e monumentos, saídas sem travamento na borda, circulação de monstros grandes nas pontes e entradas, e desvios perto da Aurora. Transparência parcial suave sem apagar objetos; nova miniatura em vitral animado. [Detalhes](docs/FLORESTA-COLISOES-0.39.11.md).
- **0.39.10** — Pontes de madeira reagem ao peso, com apoios estáveis, altura compartilhada com os personagens e rangidos. Revisão dos monumentos nas 23 salas: encostados nas paredes, orientados ao interior e com passagens livres. Miniatura animada do Capítulo III no mesmo formato das anteriores. [Detalhes](docs/FLORESTA-PONTES-0.39.10.md).
- **0.39.9** — Rios fundos bloqueiam caminhada, dash e pulo; travessias pela ponte, com rotas e entradas preservadas. Respingos e ondulações em água rasa para Aurora e monstros terrestres, passos por material, estátuas junto à parede e baús fora da travessia. [Detalhes](docs/FLORESTA-CONTATO-0.39.9.md).
- **0.39.8** — Água com correnteza contínua, espuma nas margens e pedras, respingos ancorados ao vertedouro e áudio em três camadas. Ponte real de madeira na Curva do Rio, adereços incoerentes removidos e entradas completas alinhadas ao piso. [Detalhes](docs/FLORESTA-AGUA-0.39.8.md).
- **0.39.7** — Paredes em ruínas com blocos lascados, trechos desabados, entulho, raízes e vegetação animada. Lanternas presas à pedra iluminam a alvenaria e a miniatura do caderno acompanha a revisão. [Detalhes](docs/FLORESTA-RUINAS-0.39.7.md).
- **0.39.6** — Ilhas retangulares com paredes de alvenaria e raízes; arcos alinhados às saídas, passagem e colisão coerentes; árvores animadas por conjuntos de folhas com troncos estáveis; novas ilhotas detalhadas e miniatura real no menu. [Detalhes](docs/FLORESTA-ESTRUTURA-0.39.6.md).
- **0.39.5** — 23 composições de ilhas, 16 novos marcos em pixel art, ruínas e abrigos mais detalhados, pontes de pedra/madeira/raízes e quedas de água variadas. Nascentes conectadas à bacia e ao córrego; vegetação e trilhas próprias por cenário. [Detalhes](docs/FLORESTA-CENARIOS-0.39.5.md).
- **0.39.4** — Combate da floresta com botes corrigidos, antecipação e impactos; sombras projetadas, arcos alinhados, ilhotas oscilantes, poças, córregos e vestígios de viajantes. [Detalhes](docs/FLORESTA-VIDA-0.39.4.md).
- **0.39.3** — Polimento da Floresta dos Ecos: oito folhas de sprites com 16 quadros por criatura, anatomia e materiais mais trabalhados, marcha de oito quadros ligada à distância percorrida, orientação mais estável, sombras de contato e impactos ajustados. Novos adereços, raízes, vegetação rasteira, margens e trilhas texturizadas, com iluminação revisada. Preserva as ilhas ampliadas, o vazio, as comportas e a progressão. [Detalhes e validação](docs/FLORESTA-POLIMENTO-0.39.3.md).


- **0.39.2** — Floresta dos Ecos como ilhas suspensas no vazio: céu com estrelas cadentes, névoa em camadas, fragmentos distantes e bordas rochosas com raízes. Área real ampliada de 432×240 para 560×312 unidades; caminhos, portas e câmera adaptados. Árvores com nova arte em pixel art, copas e frondes ao vento, plantas nativas animadas e iluminação fria com lanternas quentes. Cachoeiras acompanham a borda isométrica e se desfazem no vazio. [Detalhes e validação](docs/FLORESTA-NO-VAZIO-0.39.2.md).


- **0.39.1** — Retoma o padrão de sprites nativos dos capítulos I/II na floresta: oito criaturas com quadros de repouso, marcha, preparação, ataque e recuperação; elimina o atlas de duas poses do combate. Duas comportas ligadas aos totens baixam a água e revelam três salas secretas, com mecanismo animado, corrente, roldanas e sons sincronizados. Rios curvos, margens de pedra, pontes detalhadas, trilhas, ruínas e relevo revisados. [Implementação e testes](docs/FLORESTA-COMPORTAS-0.39.1.md).


- **0.39.0** — Capítulo III, **Floresta dos Ecos**: 23 salas (20 principais e três secretas), mata, ruínas, rios, pontes e cachoeiras, seis espécies, o miniboss Velho Guardião e o Cerval das Cachoeiras em três fases. Dois puzzles de totens, correntes, erupções de água evitáveis com pulo e três equipamentos próprios. Atlas originais, vegetação com movimento, ambiência de água e assinatura **by Thizzuda!** na abertura. [Detalhes e validação](docs/CAPITULO-III-0.39.0.md).


- **0.38.13** — Auditoria da sequência Ribs → menu → prólogo → Pátio e das cenas completas dos capítulos. Bloqueia início duplicado do prólogo durante carregamento, trata imagem ausente/atrasada com aviso e nova tentativa, protege o fade final das cenas contra reentrada e congela a dungeon durante a cutscene. Testes de ordem natural, falhas de rede e retorno real após vitória, sem duplicar recompensas. [Relatório](docs/AUDITORIA-CINEMATICAS-0.38.13.md).

- **0.38.12** — Prólogo com cabelo, camiseta e tecido animados nas próprias ilustrações, respiração suave no quarto, piscadas e pequenas expressões. Legendas de cinema substituem balões, caixas e digitação; luz, vórtice, grito e queda acompanham os sons. Efeitos respeitam o volume e o movimento reduzido, com transição para o Pátio preservada. A abertura RibS recebe **by Dona Sogra!!** no canto inferior direito, menor, dourado e com a mesma animação de letras acendendo de GAMES. Testes: `npm run test:prologue` e `npm run test:studio-credit`.

- **0.38.11** — Cabelo e manto animados diretamente nas texturas das cenas, piscadas e fala discreta da Iara, sinos reagindo aos toques e efeitos de magia/quebra sincronizados ao áudio. Balões e caixas de diálogo substituídos por legendas de cinema em frases completas, em ambos os capítulos. Sons são encerrados ao trocar/pular planos. Movimento reduzido mantém as ilustrações estáticas e desliga partículas/tremores. Testes: `npm run test:chapter-motion` e `npm run test:chapter-endings`.

- **0.38.10** — Os encerramentos dos capítulos agora mantêm seis planos ilustrados: quatro quadros principais, conversa com Iara no Pátio e plano de conclusão. Aurora conserva o Manto da Travessia; o diálogo não volta aos sprites do jogo. Nova folha `capitulos-epilogos.png` e teste completo `npm run test:chapter-endings`.

- **0.38.9** — Galeria de cenas com a mesma página de caderno das estações e pausas: moldura de pergaminho compartilhada, espiral, fita vermelha, imagens como cartões-postais colados e ações em tinta/carimbo.

- **0.38.8** — Galeria “Rever cenas dos capítulos” no menu principal e na pausa do Pátio, com Arquivo das Marés e Jardins de Vidro disponíveis sem concluir a campanha. Compatível com teclado, toque e controle (A reproduz; B segurado pula; B volta). Rever não altera progresso nem concede recompensas. Abertura RibS com vinheta original sintetizada: cristais, impacto grave, assinatura musical e brilho sincronizados. O primeiro gesto libera o áudio e inicia a abertura; os seguintes permitem pulá-la. Respeita volume, som desligado e movimento reduzido. Testes: `npm run test:memories`.

- **0.38.7** — Abertura do estúdio "RibS Games apresenta" ao iniciar o jogo, em pixel art: aurora e estrelas surgem do preto, o emblema de pedra com o monograma R se monta em espiral, há um impacto com onda de choque, o nome é revelado por uma varredura de luz e "apresenta" é datilografado. Depois o título entra de forma cinematográfica: a capa acorda do preto, o logo se materializa em pixels e o caderno pousa. Qualquer tecla, clique, toque ou botão pula a abertura.
- **0.38.6** — Tela de título com música: "Fantasy Orchestral Theme" (Joth, CC0, OpenGameArt), tema de abertura que começa sereno e cresce. Ela entra em fade no primeiro clique ou tecla, dá lugar à trilha do prólogo ou do Pátio e volta quando se retorna ao título pela pausa.
- **0.38.5** — Expedições como cartões-postais colados no caderno: cada capítulo tem uma ilustração em pixel art animada (o Arquivo com janela gótica, estantes, braseiros e água refletindo; os Jardins com a estufa em cúpula, trepadeiras e a semente acesa), fita adesiva, lacre de cera, carimbo de "Concluído", salas, guardião e recompensas. Ao atravessar o portal, um vórtice em pixel art nasce do portal do Pátio e gira até o clarão. O X do diário virou uma aba de couro do próprio livro.
- **0.38.4** — interface padronizada como o caderno da Aurora: painéis do Pátio (Expedições, Forja, Encantos, Incubadora) e as pausas do Pátio e dos capítulos viram páginas de pergaminho com moldura, espiral e fita; botões viram placas de pergaminho com tinta e losangos na cor da estação; medalhas de som/menu iguais às da sala. Tela cheia e pausa da sala aparecem só em telas de toque (no teclado há Esc/F11, no controle, Menu).
- **0.38.3** — logo da tela de título flutua de forma fluida (deslocamento do canvas em pixels de tela, 60 fps) em vez de saltar de pixel lógico em pixel lógico.
- **0.38.2** — novo logo no idioma da capa (letras de pedra entalhada como o portal, musgo, luz teal do vórtice, arco e anel armilar de bronze com gema, "DA AURORA" em runas acesas); caderno do menu alinhado (cada item com a própria pauta, sem quebra de linha); dash virou **passo-relâmpago**: Aurora some num lampejo, cruza o caminho quase de uma vez ferindo quem estiver nele e reaparece golpeando, deixando uma faixa de luz e vultos no trajeto.
- **0.38.1** — capa ilustrada animada na tela de título: pátio com o portal em vórtice (48 quadros), Aurora com capa ao vento (24 quadros), estrelas cadentes atrás das torres, lanternas e partículas do portal (`dist/kalandra/capa-animada.js` + `dist/kalandra/assets/capa/`). Logo e caderno vão para o terço esquerdo em telas deitadas; em pé ficam centralizados. Se as imagens não carregarem, o túnel procedural da 0.38.0 volta como reserva.
- **0.38.0** — tela de título cinematográfica (logo grande, túnel dimensional em loop, menu em forma de caderno), técnicas com seletor e cartas de energia (`Q`/`RT` lança, `R`/`Y` troca), Sopro Boreal redesenhado, tutorial da Iara só em momentos calmos e coerentes, cenas de fim de capítulo e correções de interface. [Detalhes](docs/POLIMENTO-0.38.md).

- **0.37.5** — tutorial com diálogo da Iara, mesma moldura e retrato em pixel art, cenário congelado até confirmar e retomada sem ações acidentais. [Detalhes](docs/TUTORIAL-0.37.5.md).

- **0.37.4** — tutorial gradual de comandos com Iara no Pátio e nas primeiras salas, reconhecimento de ações, rótulos de teclado/Xbox/PlayStation/toque e opções para rever ou ocultar dicas. [Detalhes](docs/TUTORIAL-0.37.4.md).

- **0.37.3** — golpes e combos com poses sincronizadas ao contato, Brasa móvel com aceleração/freada e rastros de fogo, Gelo com cristais em pixel art, árvore de Fogo/Água/Vento/Terra, menu inicial e pausas animados. [Detalhes](docs/POLIMENTO-0.37.3.md).

- **0.37.2** — reciclagem sem perda de itens com mochila cheia, comandos PlayStation no Pátio, dash cinematográfico com zoom suave, câmera lenta curta e deslizamento, e testes de reciclagem, críticos, dash e persistência do bestiário.
- **0.37.1** — identificação e ícones para controles PlayStation.
- **0.37.0** — portal de expedições, bestiário persistente, reciclagem, dash fantasma e atributos de RPG.
- **0.36.5** — fluidez, HUD, atmosfera, poças e Cofre da Maré.

## Fluxo principal (0.38.0)

1. **Prólogo animado** (`dist/index.html` → `dist/kalandra/intro.js`): apresenta Aurora, estudante do ensino médio na Terra, numa introdução cinematográfica em tela cheia com câmera, balões, onomatopeias, partículas e trilha própria. Toque/clique avança; segurar pula.
2. **Pátio da Travessia — Lobby de Kalandra** (`dist/kalandra/courtyard.js`): ilha flutuante jogável com HUD, aurora boreal, som ambiente posicional e salvamento em `localStorage`.
   - **Iara** recebe Aurora com o **Manto da Travessia** antes da primeira expedição.
   - **Forja:** aprimora arma e traje.
   - **Mesa de Encantamentos:** grava runas de fogo, gelo e passivas.
   - **Incubadora:** choca ovos encontrados nos capítulos e define o companheiro da jornada.
   - **Portal:** inicia a expedição diretamente.
3. **Capítulo I — Arquivo das Marés** (`dist/isometrico/sala.html`, [detalhes](docs/CAPITULO-I-0.32.md)): masmorra isométrica de 10 salas (Galeria Alagada, Salão das Lanternas, Salão das Correntes, Galeria dos Espelhos, Viveiro de Coral, Cripta dos Vigias, Cisterna Funda, Cofre da Maré e Santuário do Selo, além do Arquivo), com Cascudo, Mariposa, Ninho, Larva, os mini-chefes por turnos **Ermitão do Arquivo** e **Moreia-Lanterna** e o chefe **Vigia do Selo** em três fases. Ao vencer, um pergaminho ensina **Giro da Brasa** ou **Sopro Boreal**.
4. **Capítulo II — Jardins de Vidro** (`dist/isometrico/chapter-gardens.js`): 10 salas em pixel art isométrica com saltos, plataformas móveis de seiva, flores que liberam pólen, esconderijos elevados com baús, placas sensíveis à aterrissagem, **Espinheiro**, **Esporeira** e o chefe **Regente das Raízes** em três fases. Inclui **Lança de Espinho**, **Pingente de Orvalho** e **Manto de Casca-Viva**.

---

## Controles

| Ação | Teclado | Controle Xbox | Toque (paisagem) |
| --- | --- | --- | --- |
| Mover | `WASD` / Setas | Analógico esquerdo / D-pad | Joystick virtual |
| Atacar | `J` | `X` | Botão Atacar |
| Rolar / Correr | `Espaço` (segurar corre) | `A` | Botão Rolar |
| Defender / Aparar | `L` ou botão direito | `LB` | Botão Defender |
| Pular (Jardins de Vidro) | `V` | `B` | Botão Salto |
| Usar tônico | `E` | `LT` (Cap. I/II) / `B` (modo clássico) | Botão Tônico |
| Alvorada (especial) | `K` | `RB` | Botão Alvorada |
| Lançar técnica ativa (gasta cartas de energia) | `Q` | `RT` | Botão Técnica |
| Trocar técnica (Brasa ↔ Sopro) | `R` | `Y` | Botão Trocar |
| Interagir / Ler livros | `F` (ou clicar) | `LS` ou `A` próximo | Botão / toque direto |
| Diário / Inventário | `I` | `View` | Botão Diário |
| Pausar / Menu | `Esc` | `Menu` (`☰`) | Botão Pausa |

> No controle Xbox: conecte o controle e pressione qualquer botão na página para ativá-lo. Nos menus, `A` confirma, `B` volta e o direcional/analógico navega. No Pátio, o direcional escolhe estações.

---

## Executar localmente

Requer Node.js e npm. Na raiz do repositório:

```sh
npm ci
npm run dev
```

Abra http://127.0.0.1:4173/ no navegador. Não há dependências de produção nem etapa de build obrigatória: `dist/` contém o jogo estático.

> No Windows PowerShell, se a política de execução bloquear `npm.ps1`, use `npm.cmd run dev` (e `npm.cmd test`).

---

## Verificação e testes

```sh
npm test
npm run check
```

Testes de navegador (exigem servidor local aberto e Playwright/Edge):

```sh
npm run test:scene
npm run test:journal
npm run test:rendering
npm run test:iso-room
npm run test:gameplay
```

`test:phone` exige Android conectado, depuração autorizada e encaminhamento Chrome/CDP na porta `9223`.

---

## Organização do repositório

### Módulos ativos (jornada principal)
- `dist/index.html` e `dist/kalandra/`: menu principal, prólogo, áudio CC0 e Pátio da Travessia (lobby); `page-book.js` é o livro de páginas das Expedições.
- `dist/isometrico/sala.html` e módulos `chapter*.js`, `garden-*.js`, `room-*.js`, `creatures.js`, `vigia.js`: Capítulos I e II em projeção isométrica 2:1.
- `dist/masmorra/`: motor compartilhado de combate, itens, bestiário, HUD, menu/diário, tuning e renderização.
- `dist/gamepad.js`: camada padronizada de suporte a controles Xbox e PlayStation com standard mapping.
- `dist/options.js` e `dist/options.css`: menu único de Opções (Som, Controles, Jogo), usado no menu principal, nas pausas e no diário.
- `dist/isometrico/light-puzzle.js` e `light-puzzle-art.js`: enigmas de luz (espelhos, prisma, selo e flores), com a regra do feixe separada do desenho em pixel art.
- `dist/isometrico/trap-art.js`: canais das armadilhas de lanças (borda, grade, água ou poço seco, bicas e calhas) e as lanças na ordenação de profundidade.
- `dist/isometrico/room-camera.js`: câmera das salas grandes (acompanha a Aurora, avanço na direção do passo, para nas bordas).
- `dist/isometrico/long-hall.js`: andar de teste das salas grandes (Salão das Correntes), aberto por `sala.html?prototipo=salao`.
- `dist/isometrico/turn-battle.js`: batalha por turnos dos mini-chefes (turnos, golpes e defesas no tempo, travas, lumes), só lógica.
- `dist/isometrico/turn-battle-art.js`: Ermitão do Arquivo em pixel art, etiquetas de espera e travas, lumes, tomos e vinheta pontilhada.
- `dist/isometrico/battle-fx.js`: efeitos da batalha em pixel art (impactos, labaredas, cristais, colunas de luz, círculos de runas).
- `dist/isometrico/lens.js`: lente de luz das salas (brilho, cor por ambiente, luz viva e câmera próxima) em WebGL; `?lente=0` desliga.
- `dist/isometrico/room-dressing.js`: cenografia das salas do Capítulo I, chamas e partículas de cada ambiente.
- `dist/isometrico/garden-dressing.js`: cenografia de cada sala do Capítulo II, brilhos e borboletas.
- `dist/isometrico/hall-art.js`: arquitetura do Salão das Correntes e das salas dos Capítulos I e II (vãos, paredes, pisos e peças do salão).
- `dist/isometrico/forest-scenery.js`: paredes de mata, chão e vida de cada sala da Floresta dos Ecos.
- `dist/isometrico/pixel-kit.js`: ferramentas de pixel art por pontos (tufos, troncos, ruído), usadas na Floresta e no Pátio.
- `dist/kalandra/courtyard-art.js`: praça, arcada, árvore, oficinas e ilhas do Pátio da Travessia.
- `tools/battle-frames/`: pintura dos quadros dos chefes, mini-chefes, monstros e salas grandes (Python, numpy, scipy e Pillow).
- `dist/isometrico/turn-battle-ui.js` e `turn-battle.css`: painel da batalha no estilo caderno (comandos, ficha da Aurora, nome do mini-chefe).
- `dist/santuario/bag.js`: modelo de inventário/equipamento ainda reutilizado pela jornada principal.
- `tools/serve.cjs`: servidor estático local de desenvolvimento (com suporte completo a MIME types de áudio, fontes e vídeo).
- `tools/hero-frames/`: quadros da Aurora (`aurora.py`, que parte dos originais em `base/`) e das cenas do Pátio com a Iara (`patio.py`), em tamanho nativo.
- `tools/sons/`: mistura em camadas dos sons de golpe (`camadas.py`).
- `tests/`: testes unitários (`node:test`) e testes automatizados em navegador (Playwright).

### Código legado e protótipos anteriores
Mantidos no repositório para referência histórica e compatibilidade de URLs:
- `dist/santuario/`: protótipo **Santuário das Brasas** (revisão 0.5–0.6).
- `dist/masmorra/index.html`: versão top-down anterior da masmorra.
- `dist/isometrico/index.html`: expedição isométrica antiga (depende de recursos locais não versionados em `dist/isometrico/assets/moonlighter/` e não roda completa online).
- `dist/isometrico/vespera-scene.js`: estudo visual da revisão 0.23 (**não carregado** em execução).
- `dist/revisao-04.html`, `dist/game.js`, `dist/animation.js`, `dist/physics.js`, `dist/camera.js`, `dist/environment.js`: protótipo inicial de RPG.

---

## Direção de design e referências

**Moonlighter** é a referência prática principal para mecânicas, movimentação, animações, combate, esquiva e menus (reimplementados com código e recursos próprios). **GUIDUS ONE** serve como referência complementar de ação e pixel art; **ARCMMO** e **Ragnarok** orientam a visão futura de sistemas sociais, classes e progressão MMO.

- [GDD](GDD.md): universo, classes, campanhas e visão de longo prazo.
- [Relatório completo](RELATORIO-COMPLETO-2026-11-23.md): histórico, ferramentas, referências, testes e pendências.
- [Introdução e Lobby](docs/INTRO-E-LOBBY.md) e [Capítulo I — Arquivo das Marés](docs/CAPITULO-I-0.32.md).
- Histórico em `docs/`: revisões [0.5](docs/SANTUARIO-0.5.md), [0.5.1](docs/CORRECAO-0.5.1.md), [0.6](docs/REVISAO-0.6.md), [0.9](docs/CRIPTA-0.9.md), [0.10](docs/CRIPTA-0.10.md), [0.11](docs/CRIPTA-0.11.md), [0.15](docs/ISOMETRICO-0.15.md), [0.16](docs/ACABAMENTO-0.16.md), [0.17](docs/COMPOSICAO-0.17.md), [0.18](docs/PIXEL-ART-0.18.md), [0.19](docs/ESTUDO-HIBRIDO-0.19.md), [0.20](docs/CENARIO-MOONLIGHTER-0.20.md), [0.21](docs/POLIMENTO-0.21.md), [0.22](docs/COMBATE-NONSTOP2-0.22.md), [0.23](docs/CENARIOS-OTHERWORLD-0.23.md), [0.24](docs/RETORNO-E-REGISTROS-0.24.md), [0.25](docs/SALA-ISOMETRICA-0.25.md) e [0.25.1](docs/GAMEPLAY-0.25.1.md).

## Som e licenças

Música e efeitos do Pátio e do Capítulo I usam gravações CC0 do OpenGameArt (lista em [dist/kalandra/sons/ORIGEM.md](dist/kalandra/sons/ORIGEM.md) e créditos em `dist/credits.html`), tocadas via Web Audio com fallback sintetizado. Fontes incluem licenças OFL em `dist/assets/fonts/`. Recursos extraídos de jogos de terceiros (`dist/isometrico/assets/moonlighter/` e `otherworld/`) **não** são versionados nem publicados.

### Regressão da versão Web atual

Execute `npm run test:web-current` para validar o Pátio com controles Xbox/PlayStation emulados, a reciclagem pelo diário e o dash. Requer Microsoft Edge no Windows; `EDGE_PATH` permite informar outro executável Chromium. `AURORA_SCREENSHOTS` define a pasta da captura. O controle físico ainda exige validação manual.

Execute `npm run test:combat-polish` para verificar os três golpes do combo, a Brasa móvel, os efeitos elementais, aprendizado pela árvore, menus e movimento reduzido no Edge. As capturas vão para a pasta temporária ou para `AURORA_SCREENSHOTS`.

Execute `npm run test:tutorial` para validar o aprendizado nas primeiras telas, a troca de dispositivo, pausa, repetição, persistência e apresentação em celular.


### 0.39.4 — Peso no combate e sinais de vida na Floresta
- Botes com direção unitária preservada, aceleração e frenagem; antecipação, recuo e partículas de casca/folhagem nos impactos.
- Sombras projetadas pela silhueta das árvores, penumbra da copa e contato sob os objetos.
- Arcos construídos na perspectiva das duas orientações das portas.
- Ilhotas com relevo, raízes, gotejamento e oscilação lenta; poças envelhecidas e córregos rasos em novas salas.
- Abrigos abandonados, suprimentos, ferramentas e sinalizadores nas margens do percurso.
