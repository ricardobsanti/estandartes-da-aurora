# Documento de Design: Introdução e Lobby — Kalandra

## 1. Visão Geral

Este documento descreve a sequência de introdução do jogo — apresentada em formato de **animação em quadrinhos (motion comic)** — e a estrutura funcional do **Lobby de Kalandra**, o hub principal onde a protagonista retorna após a conclusão de cada capítulo.

- **Protagonista:** Aurora
- **Dimensão / Mundo:** Kalandra
- **Estilo da Cutscene Inicial:** Animação com painéis de quadrinhos dinâmicos.

## 2. Animação de Introdução (Roteiro em Quadrinhos)

A sequência inicial tem como objetivo apresentar a protagonista e justificar sua chegada abrupta ao mundo de Kalandra, fazendo a transição direta para o gameplay no Lobby.

### Quadro 1: Noite Tranquila

- **Visual:** Quarto de Aurora à noite, iluminado apenas pela luz suave da lua entrando pela janela. Ela está dormindo tranquilamente em sua cama.
- **Áudio:** Ambiente silencioso, sons suaves da noite (grilos ou vento leve).

### Quadro 2: O Despertar

- **Visual:** Um clarão ofuscante toma conta do quarto. Aurora acorda assustada, sentando-se na cama e protegendo os olhos com o braço. O painel pode usar linhas de impacto e onomatopeias visuais.
- **Áudio:** Um estrondo alto e súbito, seguido por um zumbido energético crescente.

### Quadro 3: A Sucção Dimensional

- **Visual:** Uma fenda brilhante (portal) se abre no meio do quarto. Objetos leves começam a flutuar em direção à luz. Aurora perde o equilíbrio e é puxada para dentro do vórtice dimensional, com expressão de espanto.
- **Áudio:** Som de vento forte, distorção espacial e o grito de surpresa de Aurora desaparecendo no eco do portal.

### Quadro 4: A Queda em Kalandra

- **Visual:** Transição do brilho intenso para o céu ou teto místico de **Kalandra**. Aurora surge no ar, caindo no centro de uma área segura e acolhedora — o **Lobby**. Ao se levantar e olhar ao redor, os quadrinhos se dissipam, dando lugar à câmera jogável.
- **Áudio:** Som de impacto suave da queda, seguido pelo início da trilha sonora calma e misteriosa do Lobby.

## 3. O Lobby de Kalandra (Hub Principal)

O Lobby é o ponto central de preparação e descanso do jogo. Ele é apresentado logo após a animação inicial e passa a ser o local para onde Aurora retorna automaticamente **após concluir cada capítulo**.

### Funcionalidades do Lobby

O ambiente conta com três sistemas principais de progressão, que podem ser acessados por meio de estações ou NPCs específicos espalhados pelo cenário:

#### 1. Aprimoramento de Equipamentos

- **Objetivo:** Aumentar os atributos base (ataque, defesa, durabilidade, etc.) das armas e armaduras de Aurora.
- **Funcionamento:** Utiliza recursos e materiais coletados durante os capítulos para evoluir o nível dos equipamentos.

#### 2. Sistema de Encantamentos

- **Objetivo:** Adicionar efeitos especiais, bônus elementais ou habilidades passivas aos equipamentos.
- **Funcionamento:** Permite personalizar o estilo de jogo de Aurora aplicando encantamentos que complementam sua build.

#### 3. Incubadora de Pets

- **Objetivo:** Chocar, gerenciar e preparar companheiros (pets) que auxiliarão Aurora em sua jornada.
- **Progressão:** Os ovos ou pets em si **não estão disponíveis inicialmente**; eles devem ser adquiridos ou capturados posteriormente durante a exploração e os combates nos capítulos do jogo.

## 4. Fluxo de Loop de Gameplay

1. **Introdução (Quadrinhos)** → Aurora cai no Lobby de Kalandra.
2. **Preparação no Lobby** → Aprimorar equipamentos, encantar itens e incubar pets.
3. **Exploração (Capítulos)** → Avançar na história, coletar recursos e capturar/adquirir pets.
4. **Retorno ao Lobby** → Ao concluir o capítulo, Aurora retorna ao Lobby para se fortalecer para o próximo desafio.

---

## Implementação 0.29 (16/12/2026)

### Introdução — 0.30 (`dist/kalandra/intro.js`)

A versão 0.29 (quadros em caixas com botões, miniaturas e legendas) foi rejeitada pelo usuário por parecer "caixas de diálogo de Windows antigo". Na 0.30 a introdução é uma **cena de jogo em tela cheia**, desenhada num único canvas:

- faixas pretas de cinema, vinheta e granulação de filme; câmera com zoom lento, inclinação e tremor;
- **balões de fala** de quadrinho (normal e de grito) com texto digitado e "bip" por letra; recordatórios amarelos de narração; **onomatopeias** grandes com contorno grosso e entrada de pancada;
- sem botões de navegação: **toque/clique/Enter avança**, **segurar (toque, Espaço, Enter ou Esc) pula** com anel de progresso; ícone de som discreto no canto.

| Tomada | Conteúdo | Áudio |
|---|---|---|
| Abertura | Tela preta, "TERRA · 00h47 / uma noite como qualquer outra" | Grilos e vento leve |
| 1 · Noite tranquila | Quarto esfriado pelo luar, facho da janela, poeira, "z" saindo de Aurora; "Aurora dormia. Amanhã tinha prova." | (continua) |
| 2 · O despertar | Clarão branco, tremor forte, linhas de impacto, "KRA-BUUUM!", close inclinado do rosto entrando como painel, balão "Q-que luz é essa?!" | Estrondo e zumbido crescente |
| 3 · A sucção | Câmera inclinando, vórtice em espiral sobre a fenda, folhas e lápis girando para dentro, rajadas, balão de grito "AAAAAH—!" sendo engolido; tudo vira luz | Ventania, distorção e grito com eco |
| 4a · A queda | Céu de Kalandra com as duas luas, estrelas subindo, Aurora como risco de luz; "Kalandra." | Sopro da queda |
| 4b · O pouso | Clarão, "TUM.", poeira, tremor; "Ai…" → "Onde… eu tô?" enquanto a câmera olha para os lados | Impacto suave |
| Saída | A imagem se quebra em blocos de pixels que caem e revelam o Pátio; cartão de local "Kalandra · Pátio da Travessia"; Aurora se levanta e olha ao redor | Trilha do Lobby |

Com `prefers-reduced-motion`, tremores e inclinação são desligados.

**Lacuna de arte:** a arte dos quadros 2 e 3 (`kalandra/assets/prologo.png`) ainda não mostra Aurora protegendo os olhos com o braço nem o portal exatamente no centro do quarto; o vórtice foi posicionado sobre a fenda existente.

### Lobby — `dist/kalandra/campaign.js`, `dist/kalandra/home.js`, `dist/masmorra/combat.js`

- **Aprimoramento (Forja):** arma e traje, 3 níveis cada. Arma: +3 de ataque por nível. Traje: +1 de defesa e +10 de vida máxima por nível (a "durabilidade" do documento foi interpretada como resistência/vida, pois o jogo não tem desgaste de itens). Custo: moedas + cobre bruto.
- **Encantamentos:** um por equipamento, trocável (cobra de novo). Arma: **Runa de Brasa** (fogo: 3 de dano a cada 0,5 s por 2 s) ou **Runa de Geada** (gelo: alvo lento por 1,5 s). Traje: **Runa da Vigília** (passiva: aparar recupera 6 de vida) ou **Runa da Maré** (passiva: Alvorada enche 30% mais rápido). Saves antigos com a Runa de Brasa (`rune: true`) são convertidos.
- **Incubadora:** começa vazia. O **Vigia do Selo** guarda o primeiro **Ovo de brasa**, que cai ao derrotá-lo (uma vez por save, inclusive em saves que já tinham vencido o capítulo). No retorno, o ovo vai para a Incubadora; após 3 minutos nasce **Fagulha**, que pode ser marcada para "Levar na jornada".
- **Retorno automático:** com o capítulo concluído, a barra da sala conta 8 s e devolve Aurora ao Pátio (o diário aberto e a pausa seguram a contagem; o botão "Voltar a Kalandra" continua disponível). Itens ainda no chão vão para a mochila antes do retorno.

**Pendente:** o companheiro escolhido ainda não aparece nem ajuda em combate dentro dos capítulos — o save já registra a escolha (`companion`).

Testes: `tests/campaign.test.cjs` (save, forja, encantamentos, ovo, companheiro e efeitos das runas em combate).

## Pátio 0.31 — apresentação de jogo e som profissional

A tela do Pátio da 0.30 (título de página, canvas pequeno, painel lateral com abas) foi considerada "muito feia" pelo usuário. Na 0.31:

- **Cena em tela cheia** (`kalandra/courtyard.js`): o Pátio vira uma ilha flutuante com rocha em cone, raízes e cristais pendurados sobre um mar de nuvens; céu com aurora boreal animada, estrelas cintilando, estrelas cadentes, luas com halo; vaga-lumes, brasas da forja, faíscas das runas, lampiões tremulando e luz quente em volta de Aurora. A câmera recentra a ilha quando um painel abre (com paralaxe no fundo).
- **HUD sem caixas** (`kalandra/home.js`, `style.css`, ícones em `kalandra/icons.js`): local e **objetivo atual** no canto (com coluna de luz e "!" sobre a estação do objetivo), recursos com ícones em pixel art e números que pulam ao mudar, medalhões de som e menu. Etiquetas das estações flutuam sobre a cena; perto de uma estação aparece o aviso **F · Usar a Forja**. Clicar numa etiqueta ou na estação faz Aurora caminhar até ela.
- **Painéis das estações**: véu escuro que nasce da borda direita (base da tela no celular em pé), com a cor da estação, emblema em losango, botões em forma de estandarte e tecla de atalho (Enter). Ação indisponível treme, toca som de negação e explica o motivo. Andar para longe fecha o painel; Esc volta.
- **Pausa** (Esc ou ☰): lista de texto com ▸ ◂, volumes de Música e Efeitos, Rever o prólogo e Menu principal; a trilha fica abafada.
- **Travessia**: o portal suga a luz, a tela se fecha em um círculo luminoso e o capítulo carrega; na volta, Aurora sai do portal com o som invertido.
- **Som** (`kalandra/audio.js`, `kalandra/sons/`): música "A New Town" (harpa, cynicmusic, CC0) com respiros de ambiente entre repetições; passos, páginas, moedas, marteladas na bigorna, magia, casca rachando, portal e vinhetas de pizzicato (Kenney e outros, CC0). Reverb de convolução gerado em tempo real; ambiente posicional por estação; efeitos sintetizados como reserva. O menu principal também virou lista de jogo.


## Polimento cinematográfico — 0.38.12

- As quatro ilustrações de `dist/kalandra/assets/prologo.png` permanecem como base, com a Aurora de roupa cotidiana.
- `chapter-motion.js` compartilha o renderizador dos capítulos: recortes de cabelo e roupa, respiração suave do tecido e expressões preservam os pixels da ilustração; o close do despertar usa o mesmo quadro animado.
- `chapter-tracks.js` contém o roteiro de legendas do prólogo. Falas e narração aparecem inteiras em trechos curtos, com o mesmo estilo de filme dos capítulos, sem balões, caixas de quadrinho, onomatopeias grandes ou bipes de digitação.
- O clarão e o susto entram com o estrondo, a sucção e a fala acompanham a entrada do portal e o grito, e o impacto dispara ao tocar o chão. O tema musical existente é mantido.
- A camada de áudio respeita efeitos/som desligado, incluindo o envio de reverberação. Movimento reduzido mantém texturas estáticas e dispensa tremor, partículas e flashes intensos; a saída para o Pátio usa uma dissolução curta.
- A chegada chama a conclusão do prólogo uma vez, mantém o manto para o encontro com Iara e não concede recursos extras. Rever/pular funciona com teclado, toque e controle.
- A abertura do estúdio inclui **by Dona Sogra!!** no canto inferior direito, em fonte pixelada menor e na mesma paleta dourada de GAMES. As duas inscrições usam a mesma rotina de acendimento letra por letra com cintilação. A assinatura participa da dissolução de saída.

Validação: `npm run test:prologue` cobre a reprodução inteira, os quatro quadros animados, legendas em 844×390, replay, pular com teclado/Xbox, movimento reduzido, som e a chegada ao Pátio. `npm run test:studio-credit` confere a sequência crescente de pixels dourados da assinatura, além de sua posição/acessibilidade.
