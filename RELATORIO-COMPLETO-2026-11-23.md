# Relatório completo — Estandartes da Aurora

Data: 23/11/2026. Versão do jogo: **0.6.0**.

> **Requisito explícito para a continuidade:** o jogo precisa incorporar as mecânicas e a linguagem de animação do **Moonlighter instalado neste notebook**, em `C:\Program Files (x86)\Steam\steamapps\common\Moonlighter`. Moonlighter é a referência prática principal para movimentação, combate, esquiva, reação ao dano, interação e menus. É necessário estudar o comportamento em funcionamento, comparar poses e tempos de ação e reimplementar os sistemas com recursos próprios, adaptando-os ao MMO. Uma semelhança apenas visual não satisfaz o pedido. Manter PC e celular, joystick virtual no celular e modo paisagem. A análise já feita e a versão 0.6 **não significam que esse requisito esteja concluído**. A direção detalhada e sua prioridade estão registradas em `GDD.md`.

Este documento consolida o trabalho registrado no projeto, nos documentos de revisão, no histórico Git, nas análises locais e nas evidências de testes. Os números e limitações abaixo descrevem essas evidências; testes antigos não equivalem a uma nova execução de todos os testes nesta data. A elaboração deste relatório não alterou o funcionamento do jogo nem gerou uma nova publicação.

## 1. Onde está o projeto

**Diretório principal: `C:\Projetos\Estandartes-da-Aurora`**

| Local | Conteúdo |
| --- | --- |
| `dist\` | Arquivos estáticos que compõem o site/jogo distribuído |
| `dist\santuario\` | Cena atual: Santuário das Brasas |
| `dist\revisao-04.html` | Protótipo anterior, preservado, com classes e progresso local |
| `docs\` | Documentação das revisões, correções e prompts de arte |
| `tests\` | Testes de regras, navegador, controles e renderização |
| `tools\` | Servidor local e scripts auxiliares de preparação e inspeção |
| `art\` | Referências, capturas, vídeos e resultados locais de desenvolvimento; pasta ignorada no Git |
| `art\3d-discarded\` | Experimento 3D abandonado, preservado para histórico local |
| `GDD.md` | Documento de concepção do jogo |
| `ART.md` e `ANIMATIONS.md` | Direção e documentação de arte/animação das etapas anteriores |

Diretórios de estudo separados do jogo:

- **GUIDUS ONE:** `C:\Projetos\Guidus-One-Analise`.
- **Moonlighter:** `C:\Projetos\Moonlighter-Analise`.
- Instalação de Moonlighter consultada: `C:\Program Files (x86)\Steam\steamapps\common\Moonlighter`.

Endereços do site:

- Site: https://estandartes-da-aurora.merigus.chatgpt.site
- Cena atual: https://estandartes-da-aurora.merigus.chatgpt.site/santuario/?v=0.6.0
- Demonstração gravada: https://estandartes-da-aurora.merigus.chatgpt.site/santuario/motion.html
- Protótipo anterior: https://estandartes-da-aurora.merigus.chatgpt.site/revisao-04.html

O site está ativo, com controle de acesso personalizado. Não foi transformado em um site de acesso público irrestrito. A revisão publicada identificada no serviço é a sexta publicação. O commit do jogo atual é `c77afea27a00927f13e531b8e7621cc699b5cc81`.

## 2. O que existe hoje, de forma objetiva

O resultado atual é um **protótipo jogável solo, em pixel art, para navegador**, com controles de PC e celular, paisagem, movimentação contínua, colisões, inimigos, combate, esquiva, câmera e diário/inventário.

**Ainda não existe um MMO funcional.** Não há servidor de mundo compartilhado, contas próprias do jogo, personagens sincronizados entre jogadores, banco de progresso, grupos, guildas, comércio multiplayer ou combate em rede. A autenticação de acesso ao site não substitui esses sistemas.

Também não foi implementado o conjunto integral de mecânicas de GUIDUS ONE ou Moonlighter. Foi feita análise de referências e uma implementação própria de parte dos sistemas. A qualidade visual ainda depende da sua aprovação; o histórico registra suas rejeições, não uma aprovação final.

Há dois protótipos distintos preservados: a revisão antiga com classes/progressão local e o Santuário atual com a nova direção visual e os menus novos. **As funcionalidades dos dois ainda não estão todas reunidas na cena atual.**

## 3. Conceito, história e classes

Foi criado o documento `GDD.md` para Estandartes da Aurora, com universo original de fantasia épica, região de Véspera, juramentos, povos, ameaça antiga, progressão, atividades, estrutura de mundo e proposta MMO. A referência de tom foi a aventura de fantasia épica solicitada, com conteúdo próprio.

As seis classes-base propostas foram Espadachim, Arqueiro, Arcanista, Acólito, Ladino e Artífice. O planejamento descreve as seguintes ramificações:

| Base | Caminho A | Caminho B |
| --- | --- | --- |
| Espadachim | Cavaleiro → Guardião dos Votos → Bastião da Aurora | Duelista → Mestre de Guerra → Lâmina do Alvorecer |
| Arqueiro | Caçador → Atirador Rúnico → Sentinela do Horizonte | Batedor → Guardião do Bosque → Vigia das Raízes |
| Arcanista | Elementalista → Mestre das Tempestades → Arconte Celeste | Tecelão Rúnico → Cronista do Éter → Oráculo dos Instantes |
| Acólito | Sacerdote → Hierofante → Farol Vivo | Monge → Punho dos Juramentos → Avatar da Alvorada |
| Ladino | Assassino → Dançarino das Sombras → Espectro do Crepúsculo | Menestrel → Cantor de Epopeias → Voz dos Sete Caminhos |
| Artífice | Ferreiro de Batalha → Mestre de Engrenagens → Forjador de Estrelas | Alquimista → Transmutador → Sábio da Primeira Chama |

O GDD prevê marcos de evolução em nível 20/ofício 15, nível 45/ofício 25 e nível 75/ofício 30, com limite inicial de nível 80. **Esses marcos são planejamento.** A demonstração antiga usa uma primeira evolução simplificada no nível 3 para permitir avaliar o ciclo rapidamente.

Na revisão antiga, a primeira evolução efetivamente programada é: Espadachim → Cavaleiro; Arqueiro → Caçador; Arcanista → Elementalista; Acólito → Sacerdote; Ladino → Assassino; Artífice → Alquimista. As demais ramificações completas não estão implementadas. O personagem atual do Santuário é o Vigia das Brasas, uma base de combate para avaliação, e não o sistema completo das seis classes.

## 4. Histórico de versões e mudanças

| Versão | Commit | Trabalho principal | Distribuição |
| --- | --- | --- | --- |
| 0.1.0 | `e50517b` | GDD, arte inicial e protótipo solo de exploração, classes e progressão | Publicada |
| 0.2.0 | `04d609e` | Sprites LPC com quadros reais de caminhada/ataque, javali animado e revisão do deslocamento | Publicada |
| 0.3.0 | `8757f51` | Revisão pixel art, arqueiro, interface, colisões, câmera e ambiente | Empacotada; sem publicação independente |
| 0.4.0 | `23064e8` | Cidade e floresta, passagem entre mapas e colisões por mundo | Publicada |
| 0.5.0 | `137cccf` | Santuário original, controles PC/celular em paisagem, combate e nova direção visual | Publicada |
| 0.5.1 | `0a1f711` | Proteções para a falha de renderização em que aparecia somente a interface | Publicada |
| 0.6.0 | `c77afea` | Diário em livro, mochila funcional, equipamento, novos golpes/esquivas e resposta de movimento | Publicada |

Também houve um experimento com Three.js e recursos KayKit para uma cena 3D. Ele foi rejeitado no processo de avaliação e retirado do jogo em execução. Os arquivos locais foram arquivados em `art\3d-discarded`. O jogo atual usa Canvas 2D, sem Three.js como dependência de produção. Blender não integra a produção atual.

## 5. O que foi implementado no protótipo anterior

O protótipo preservado em `dist/revisao-04.html` contém:

- Criação e seleção de até seis personagens locais, com seis classes-base.
- Nível, experiência, ouro, poções e descanso.
- Missão de derrotar cinco inimigos, com recompensa de 70 XP, 50 de ouro e arma.
- Primeira evolução de classe simplificada no nível 3.
- NPCs Ivara, Brena, Tomi e Maela e diálogos associados ao ciclo de demonstração.
- Cidade, floresta, portal e colisões específicas de cada mapa.
- Caminhada por clique com busca de caminho, além de controles de movimento.
- Perseguição de alvo, ataque e inimigos javalis, incluindo chefe.
- Equipamento simples que altera atributos.
- Salvamento no `localStorage` do navegador e exportação de JSON; não há importação correspondente.
- Câmera com aproximação em combate e retorno ao enquadramento normal.

Essa etapa recebeu substituição de poses estáticas por animações com quadros de sprites. Foi feita preparação de variantes de heróis, correção de escala e pivôs, preparação do javali e revisão das ações. Sua preservação permite comparar as versões sem apagar o trabalho anterior.

## 6. Mundo e conteúdo do Santuário atual

O Santuário das Brasas é uma cena própria de avaliação, composta por grade de 38 × 29 células de 32 unidades: 1.216 × 928 unidades de mundo. O modelo registra 26 objetos de cenário e oito fontes de luz.

Foram implementados pisos, paredes/obstáculos, elementos decorativos, pontos de interação, fogo e efeitos ambientais, luzes e sombras estilizadas, partículas e efeitos de impacto. O personagem tem animação de repouso, caminhada, ataque e esquiva; os ecos e o fogo também têm quadros animados.

A cena contém três inimigos do tipo eco, com uma mesma base visual. A jornada pede dissipar os três e interagir com o cristal. Não são três famílias distintas de monstros, nem um mundo aberto completo com cidades e masmorras conectadas.

## 7. Controles, movimentação e colisões

### PC

- WASD ou setas: movimentar; mouse: mirar.
- Espaço/clique de ataque: atacar.
- 1: Clarão; 2 ou Shift: esquiva; 3: poção; E: interagir.
- B/I: mochila; C: personagem; J: jornada; Esc: fechar o diário.
- No inventário, setas selecionam e Enter executa a ação aplicável.

O movimento atual é contínuo em oito direções, com velocidade diagonal normalizada. **Oito direções de movimento não significam oito conjuntos de sprites desenhados:** existem frente, costas e perfil, com espelhamento para o outro lado, produzindo quatro orientações visuais principais.

### Celular

Foi implementado joystick virtual analógico, com direção/intensidade de arraste, e botões de ação para usar com o outro dedo. O layout considera paisagem, áreas de toque, interface adaptada e interação simultânea de deslocamento e ataque. O inventário oferece toque e a opção “Mover item” como alternativa ao arraste.

### Resposta e física

A velocidade-base atual é de 112 unidades/s. A caminhada troca quadros pela distância percorrida, em vez de apenas pelo tempo, com referência de 11,2 unidades por quadro. Há resposta inicial curta e parada imediata ao soltar o controle.

A colisão verifica o volume junto aos pés do personagem. O deslocamento é subdividido em passos menores para reduzir atravessamento de obstáculos; há deslizamento ao longo das superfícies. As laterais sólidas de passagens bloqueiam, enquanto o vão permanece utilizável. Esquivas também respeitam a colisão. Ataques verificam obstrução/linha de visão para impedir acerto através de paredes.

Isso é uma implementação de colisões para um RPG 2D; não é uma simulação física complexa de corpos rígidos. Não há evidência de validação manual exaustiva de toda combinação possível de canto, obstáculo e ação.

## 8. Câmera e vida no cenário

Foi implementado acompanhamento suave do personagem, antecipação de movimento/mira, pequenas respostas ao impacto e ajuste de aproximação. Na cena atual, o zoom-base é 1,4 e pode ser ajustado entre 1,1 e 1,9.

Ao entrar em combate, o enquadramento recebe um multiplicador de **1,08**, criando o mini zoom solicitado; ao sair, retorna suavemente ao valor-base. A opção de redução de movimentos desativa a aproximação extra, o tremor e a antecipação.

Fogo, partículas, inimigos, animações de repouso e efeitos luminosos dão movimento à cena. Isso não representa uma cidade com rotina de moradores, clima completo, ciclo econômico ou simulação de ecossistema. A cena atual não tem trilha sonora nem um conjunto completo de efeitos de áudio; a versão antiga tinha sons sintéticos simples opcionais.

## 9. Combate atual

O herói começa com 100 de vida e 100 de energia. Foi implementada uma combinação de três golpes com preparação, impacto, recuperação e entrada antecipada para encadear a próxima ação.

| Ação | Valores e comportamento |
| --- | --- |
| Golpe 1 | Duração 0,38 s; preparação 0,15 s; alcance 68; dano ×1 |
| Golpe 2 | Duração 0,40 s; preparação 0,16 s; alcance 72; dano ×1,1 |
| Golpe 3 | Duração 0,53 s; preparação 0,23 s; alcance 82; dano ×1,6; efeito mais amplo |
| Entrada antecipada | Janela final de 0,16 s para encadear |
| Clarão | Dano 28; raio 130; custo 25 de energia; recarga 4 s |
| Esquiva | Duração 0,36 s; invulnerabilidade 0,29 s; custo 15; recarga 1,1 s |
| Poção | Recupera 45 de vida; recarga 3 s; três unidades iniciais |
| Recuperação de energia | 5/s na base; 7/s com o talismã correspondente |

O golpe segue a direção da mira. A esquiva usa pose de corpo recolhido, velocidade variável, pode cancelar o ataque e mantém bloqueio por cenário. Impactos incluem pausa breve, efeito visual e pequeno recuo do inimigo.

Cada eco tem 36 de vida, dano-base 9 reduzido pela defesa com mínimo de 1, aproximação a 42 unidades/s, preparação de ataque de 0,6 s e recuperação de 0,8 s. A lógica limita perseguição e retorno por distância. Há reaparecimento após 16 s. Cada derrota concede três moedas e um Fragmento de Eco se houver espaço na mochila.

Esses são valores de protótipo, sujeitos a balanceamento. Não há PvP, chefes completos, habilidades de todas as classes nem validação de combate por servidor.

## 10. Menus, diário e inventário da versão 0.6

O menu foi reconstruído como um diário/livro com arte própria, fonte Pixelify Sans e quatro abas: **Mochila, Personagem, Jornada e Opções**. Abertura, fechamento e troca de página usam transições curtas, próximas de 0,167 s.

Implementado:

- Mochila de 20 espaços, com seis inicialmente ocupados e arma inicial equipada.
- Seleção, nome, descrição, indicação de raridade e ações adequadas ao item.
- Organização dos itens, movimentação por destino e arraste com mouse.
- Troca de equipamento sem apagar nem duplicar o equipamento anterior.
- Retirada de equipamento apenas quando existe espaço disponível.
- Consumo de poções com verificação de quantidade.
- Arma, traje e talismã que alteram ataque, defesa e recuperação de energia.
- Ficha com personagem animado, equipamentos e atributos.
- Jornada que acompanha os ecos e a ativação do cristal.
- Opções de câmera, redução de movimento e reinício.
- Foco de teclado contido no diário, fechamento por Esc e interrupção do deslocamento ao abri-lo.

Itens definidos:

| Item | Tipo | Efeito principal |
| --- | --- | --- |
| Sabre da Vigília | Arma inicial | Ataque 14 |
| Lâmina de Cobre | Arma | Ataque 18 |
| Casaco do Peregrino | Traje | Defesa +2 |
| Selo da Brasa | Talismã | Recuperação de energia +2/s |
| Tônico da Aurora | Consumível | Recupera 45 de vida |
| Cobre Bruto | Material | Sem fabricação implementada |
| Seiva Clara | Material | Sem fabricação implementada |
| Fragmento de Eco | Material/recompensa | Recebido ao derrotar ecos, conforme capacidade |

O personagem começa com 12 moedas. Raridades são definições fixas; não há geração procedural de afixos. Equipamentos mudam atributos, **mas não mudam a roupa ou arma desenhada no sprite**.

**Limitações:** mochila e progresso do Santuário ficam apenas na sessão; recarregar/reiniciar restaura o início. O diário pausa a simulação solo, incluindo recargas. Essa pausa precisa ser redesenhada para um MMO, pois um jogador não pode pausar o mundo dos demais. Loja, fabricação, preços dinâmicos e ciclo de vender mercadorias de Moonlighter ainda não foram implementados.

## 11. Produção e preparação da arte

Foram geradas e preparadas artes próprias com Imagegen, sem necessidade de chave de API fornecida por você. A preparação envolveu recortes, transparência, padronização de células, pivôs e integração com as animações. Prompts estão registrados nos documentos da revisão.

Recursos principais do Santuário:

| Recurso | Conteúdo |
| --- | --- |
| `tile-0.png` a `tile-15.png` | Dezesseis peças para composição do cenário |
| `warden.png` | 32 células: 24 de caminhada e oito da ação antiga |
| `idle.png` | 12 células de repouso, quatro por vista |
| `actions.png` | 36 células novas: 18 de golpes e 18 de esquiva, seis por vista de cada ação |
| `echo.png` | Oito células do inimigo |
| `fire.png` | Oito células de fogo |
| `journal-book.png` | Fundo original do diário |

São 96 células armazenadas nas folhas de atores/efeitos listadas, incluindo oito da ação antiga substituída. Esse total não deve ser apresentado como 96 quadros distintos simultaneamente ativos nem como 96 personagens.

Nas revisões anteriores foram utilizados recursos **Universal LPC**, com referência ao commit `29c1d69d0608e53decf1b4378f93c6d2b0d9443f`, e Wild Boar. O javali envolve créditos de BenCreating, daneeklu e Sharm, com comissão Castelonia. Os recursos correspondentes usam CC-BY-SA 3.0, com atribuição preservada. O arqueiro da etapa 0.3 utilizou guias de poses LPC, mantendo essa identificação. A arte nova não apaga obrigações das artes anteriores preservadas.

Foram incluídas as fontes Inter, Cinzel e Pixelify Sans com suas licenças OFL. Recursos gráficos/sonoros de GUIDUS ONE, Moonlighter, ARCMMO e Ragnarok não foram incorporados ao jogo distribuído como se fossem recursos próprios.

## 12. Referências analisadas

### ARCMMO e Ragnarok

Os prints fornecidos orientaram a composição da interface, presença de NPCs, praça, escala dos personagens e leitura de RPG 2D. Foram considerados os vídeos locais:

- `C:\Users\ricar\Videos\Gravações de Tela\Gravação de Tela 2026-11-23 112618.mp4`: aproximadamente 21,4 s; 3438 × 1396.
- `C:\Users\ricar\Videos\Gravações de Tela\Gravação de Tela 2026-11-23 120456.mp4`: aproximadamente 24,17 s; 1708 × 794.

Foram feitas inspeção de vídeo e referências de quadros para deslocamento, câmera, composição e interface. Não foi feito desmonte do código de ARCMMO ou Ragnarok, nem reprodução integral de seus sistemas. A aproximação estética das primeiras etapas não atingiu sua expectativa, conforme suas avaliações.

### GUIDUS ONE

Foi criada uma área de análise em `C:\Projetos\Guidus-One-Analise`, com inventário do aplicativo, metadados de recursos, documentação de mecânicas e proposta de adaptação MMO.

Foram copiadas para estudo quatro partes APK do aplicativo instalado, totalizando 225.379.458 bytes, aproximadamente 214,9 MiB. Identificação: `com.izzle.go`, versão 1.4.1, código 1000124, ARM64. A análise identificou Unity 6000.3.24f1 e IL2CPP.

A leitura com UnityPy registrou, na base analisada, 9.966 objetos Sprite, 1.191 Texture2D, 1.063 AnimationClip, 290 AnimatorController, 152 Tilemap, 1.793 ParticleSystem, 136 AudioClip, 406 Rigidbody2D, 406 BoxCollider2D e 131 CircleCollider2D, além da presença de `33.bundle`.

**Esses são objetos serializados, sujeitos a variantes e dependências; não são contagens de personagens únicos nem prova de que todo conteúdo remoto foi obtido.** A duração mediana dos clipes analisados foi aproximadamente 0,85 s, com máximo de 19,5167 s. Taxas de amostragem 60/100/12/24 encontradas em metadados não equivalem diretamente à frequência visual dos sprites.

No aparelho foram observados acampamento, evolução, bênçãos em grade, arraste de equipamento, passagem para rota/masmorra, inimigos, dano e derrota. Ficaram capturas, eventos de entrada e uma gravação de aproximadamente 18 s em `captures\combat-observation.mp4`.

O teste avançou normalmente o tutorial e utilizou uma tentativa que terminou em derrota. Não houve compra, confirmação de recuperação paga, limpeza dos dados nem edição direta do save.

Você informou não possuir autorização para reutilizar os recursos e escolheu usar referência e criar recursos próprios. Por isso, a análise não se tornou uma cópia de gráficos, sons ou código no jogo distribuído. Não foi recuperado o projeto Unity original nem o código-fonte C# completo, e nenhum APK foi convertido automaticamente em MMO.

### Moonlighter

Foi criada a área `C:\Projetos\Moonlighter-Analise`. A instalação foi identificada como Unity 2019.2.7f2. A leitura de cinco arquivos de recursos registrou 8.510 objetos Sprite, 2.844 Texture2D, 964 AnimationClip, 71 AnimatorController, 680 AudioClip, 200 ParticleSystem, 731 BoxCollider2D, 85 PolygonCollider2D, 13 CircleCollider2D e dois EdgeCollider2D.

Foram produzidos `inventory.json`, `movement-clips.json`, `ui-sprites.json`, documentação e scripts. O inventário ampliado reuniu 306 nomes de clipes relacionados a movimento/combate. Nomes genéricos também pertencem a NPCs e outros objetos; isso não prova que todos sejam movimentos do protagonista Will.

A inspeção de interface catalogou 63 objetos Sprite. Foram examinadas referências privadas, incluindo `Inventory_base` de 519 × 274 e sua variante DLC: mochila à esquerda, equipamento/personagem à direita, abas superiores e ações inferiores. Uma referência de menu principal selecionada resultou em imagem verde uniforme e não serviu como guia visual útil.

Metadados de abertura/fechamento/deslizamento do inventário indicaram cerca de 0,1667 s, com amostragem de 12 Hz; também apareceram referências de baús de 0,5 s e disparos de 0,75 s. Esses dados orientaram o ritmo das transições próprias.

As tentativas de iniciar o executável e iniciar via Steam não mantiveram o processo ativo. **Não foi realizada uma navegação interativa completa de todos os menus de Moonlighter neste ambiente.** Não foi recuperado o projeto original, alterada a instalação, modificado o save ou contornada proteção de acesso. As imagens de estudo ficaram em `reference-private`, fora do jogo distribuído.

## 13. Ferramentas utilizadas e instalações

| Ferramenta | Situação/uso |
| --- | --- |
| Node.js 26.13.0 | Já disponível; servidor local e testes |
| Playwright 1.65.1 | Dependência de desenvolvimento para automação |
| Microsoft Edge | Navegador já instalado utilizado nos testes |
| FFmpeg do Playwright, revisão 1013 | Componente baixado para gravação; cerca de 1,6 MiB |
| Winldd, revisão 1007 | Componente auxiliar baixado |
| Python | Scripts de preparação e inspeção |
| Pillow 13.0.0 | Preparação de imagens em ambiente virtual |
| OpenCV 5.1.0 e NumPy 2.4.6 | Inspeção/preparação audiovisual no ambiente virtual principal |
| UnityPy 1.25.4 e dependências | Instalados no ambiente isolado de análise de GUIDUS ONE |
| ADB | Ferramenta já existente em `C:\Projetos\Ferramentas\menestrel-android\sdk\platform-tools\adb.exe` |
| Imagegen | Geração das artes próprias |

O aparelho usado foi um Motorola Edge 60 Pro. Foram utilizados encaminhamentos ADB para o servidor local na porta 4173 e depuração Chrome na 9223, com automação por CDP. Isso não instalou um APK próprio do jogo: a experiência testada é web.

Phaser e Colyseus aparecem como possibilidades de arquitetura, **não como motor/servidor multiplayer já entregue**. Não há dependências de produção no `package.json` atual; Playwright é ferramenta de desenvolvimento.

## 14. Organização do código

| Arquivo | Responsabilidade |
| --- | --- |
| `dist/index.html` | Entrada/redirecionamento para o Santuário |
| `dist/santuario/index.html` | Estrutura da cena atual e interface |
| `dist/santuario/scene.js` | Loop, desenho Canvas 2D, controles, combate, inimigos, câmera e integração do diário |
| `dist/santuario/model.js` | Grade, cenário, fontes de luz, colisões e obstruções |
| `dist/santuario/bag.js` | Definições de itens, capacidade, quantidades, organização, equipamento e atributos |
| `dist/santuario/journal.js` | Abas, interações, navegação, foco e transições do diário |
| `dist/santuario/scene.css` | Interface e controles da cena |
| `dist/santuario/journal.css` | Estilo e comportamento visual do livro |
| `dist/santuario/assets/` | Imagens próprias utilizadas na cena |
| `dist/santuario/credits.html` | Créditos da cena |
| `dist/santuario/motion.html` e `preview.webm` | Página e gravação demonstrativa |
| `dist/core.js`, `game.js`, `animation.js` | Regras e execução do protótipo anterior |
| `dist/physics.js`, `camera.js`, `environment.js`, `world-data.js` | Subsistemas do protótipo anterior |
| `tools/serve.cjs` | Servidor local |

Outros scripts incluem `compose-heroes.py`, `download-animation-assets.cjs`, `download-fonts.cjs`, `inspect-video.py`, `prepare-boar.py`, `prepare-review-art.py` e `record-santuario.cjs`.

O estado principal da cena está encapsulado. Existem pontos de inspeção `sanctuaryDebug` e `sanctuaryProject` para automação. A configuração de hospedagem está em `.openai/hosting.json`, com `dist` como diretório estático. Não há etapa de compilação obrigatória do jogo atual.

## 15. Falhas encontradas e correções

### Interface aparecendo com o mundo vazio

Você enviou um print em que a interface aparecia, mas o cenário e o personagem não. A cena pôde ser renderizada em testes locais e publicados novos. Foi identificada uma vulnerabilidade: funções genéricas expostas no escopo global, como `render` e `frame`, poderiam ser substituídas por outros scripts. Uma simulação dessa substituição interrompeu o desenho.

Na 0.5.1 foram aplicados:

- Encapsulamento do código em função isolada.
- Desenho inicial após carregar os recursos, antes de liberar o início.
- Restauração de transformação, transparência, filtro e composição do Canvas.
- Agendamento do próximo quadro antes da execução protegida por tratamento de erros.
- Aviso de falha e revisão de cache/versão dos recursos.
- Testes de substituição de funções globais, carregamento lento e mudança de tamanho.

**A causa exata da tela vazia no seu Chrome não foi comprovada.** A correção removeu uma vulnerabilidade reproduzível; não há base para atribuir definitivamente o problema a um widget ou extensão específica.

### Problemas de direção e qualidade

Foram revisados o uso de poses estáticas, as direções do ataque, a parada do personagem, a colisão de esquiva, o enquadramento distante e os menus. O experimento 3D foi abandonado. Essas correções existem no código, mas os testes não demonstram por si só que a qualidade artística já atingiu suas referências.

## 16. Testes e evidências registradas

| Verificação | Evidência/resultado registrado | Limite |
| --- | --- | --- |
| Regras automatizadas | 23 testes passando na revisão 0.6 | Regras cobertas não equivalem a aprovação visual |
| Sintaxe | Verificação dos scripts atuais e legados | Não mede experiência de uso |
| Ciclo do protótipo antigo | Cinco derrotas, recompensa, equipamento, nível 3, evolução e recarga do save | Progresso local, sem servidor |
| Folhas de animação anteriores | Verificação das classes e de quadros distintos de caminhada | Não garante qualidade artística final |
| Cena atual no navegador | Movimento, combate, três ecos, cristal, combo e esquiva | Automação de uma cena curta |
| Zoom de combate | Aproximação registrada perto de 1,512 e retorno perto de 1,400 | Valores de uma execução, não garantia universal |
| Diário 0.6 | Mouse, teclado, arraste, abas, atributos, equipamento e ações | Toque novo verificado em emulação |
| Celular físico na 0.5 | Chrome Android em paisagem, viewport 1082 × 426, deslocamento e ataque simultâneos, sem erros registrados | Não é teste físico do diário novo da 0.6 |
| Renderização | Substituição de globais, imagens lentas e mudança de 3440 × 1305 para 1082 × 426 | Não reproduziu com certeza a causa original no seu Chrome |
| Versão publicada 0.6 | Cena pronta, sem erro reportado, personagem deslocado, arma trocada e diário fechado | Teste pontual de publicação |

Exemplos de evidências locais: `art/v04-report.json`, `art/santuario-desktop-report.json`, `art/santuario-phone-report.json` e `art/blank-published-report.json`. A execução desktop registrada teve mediana de quadro perto de 16,7 ms; isso não deve ser divulgado como promessa de 60 FPS em qualquer aparelho.

Na última revisão o telefone não estava disponível em `adb devices`. Portanto, não foi concluído um teste físico do diário 0.6. A gravação de demonstração também não substitui um teste seu com controle direto.

## 17. Publicações e pacotes

O histórico de preparação registra pacotes das sete revisões, incluindo a 0.3 que não recebeu publicação independente. Os nomes/tamanhos abaixo são registros dessa preparação; eles não significam que os arquivos estejam atualmente na raiz do projeto:

| Pacote | Tamanho registrado em bytes |
| --- | ---: |
| `aurora-0.1.0.tar.gz` | 8.467.539 |
| `aurora-0.2.0.tar.gz` | 9.998.561 |
| `aurora-0.3.0-pixel.tar.gz` | 11.011.609 |
| `aurora-0.4.0-pixel.tar.gz` | 17.822.771 |
| `aurora-0.5.0-santuario.tar.gz` | 22.711.990 |
| `aurora-0.5.1-render-fix.tar.gz` | 22.712.307 |
| `aurora-0.6.0-journal.tar.gz` | 23.850.824 |

O histórico Git guarda os estados do código. Antes deste relatório, a árvore do projeto estava limpa. Os documentos deste relatório são novos arquivos locais; não constituem uma nova versão publicada do jogo.

## 18. O que ainda falta para a sua proposta

- Aprovação sua de arte, escala, animação, movimentação e menus.
- Revisão artística consistente de cenário, personagens, interface, efeitos e áudio.
- Validação física da versão atual em celular e testes prolongados de conforto/desempenho.
- Reunir progressão/classes do protótipo anterior com a nova cena, redesenhando o que for necessário.
- Salvamento persistente do Santuário e sistema de contas do jogo.
- Servidor autoritativo, sincronização, reconexão e validação de ações/inventário.
- Mundo compartilhado, canais/instâncias e dimensionamento para múltiplos jogadores.
- Grupos, chat, guildas, comércio e economia com proteção contra duplicação.
- Todas as evoluções de classes, árvores de habilidades, balanceamento e equipamentos visuais.
- Mais mapas, NPCs, missões, inimigos, chefes e masmorras.
- Loja, fabricação, preços, coleta e demais sistemas desejados das referências.
- Rever a pausa do diário para uso online.
- Operação de produção: banco, backup, observabilidade e testes de carga.

Não foi entregue uma cópia integral de GUIDUS ONE/Moonlighter nem a conversão de um deles em MMO. Foi construída uma base própria de avaliação, com referências estudadas e sistemas parciais implementados.

## 19. Como executar e conferir

No PowerShell:

```powershell
Set-Location -LiteralPath 'C:\Projetos\Estandartes-da-Aurora'
npm install
npm run dev
```

Abrir `http://127.0.0.1:4173/santuario/`. A instalação é necessária apenas se as dependências de desenvolvimento ainda não estiverem disponíveis.

Em outro terminal, com o servidor aberto para os testes de navegador:

```powershell
npm test
npm run check
npm run test:scene
npm run test:journal
npm run test:rendering
```

Também existem `test:browser`, `test:movement` e `test:review` para o protótipo anterior. `test:phone` exige o aparelho conectado, depuração autorizada e encaminhamento CDP na porta 9223; não funciona apenas com emulação de tela.

## 20. Documentação complementar e inventário

- `GDD.md`: proposta completa e classes planejadas.
- `docs/SANTUARIO-0.5.md` e `docs/SANTUARIO-PROMPTS.json`: nova direção e produção de arte.
- `docs/CORRECAO-0.5.1.md`: tratamento da falha de renderização.
- `docs/REVISAO-0.6.md` e `docs/REVISAO-0.6-PROMPTS.json`: diário, movimento e novas ações.
- `C:\Projetos\Guidus-One-Analise`: relatório técnico, mecânicas, adaptação MMO, inventário do pacote e métricas.
- `C:\Projetos\Moonlighter-Analise`: inventários, métricas de animação, referências privadas e scripts de análise.
- `ARQUIVOS-PROJETO-2026-11-23.csv`: inventário dos arquivos de fonte/documentação não ignorados, com caminho relativo, tamanho e SHA-256. Exclui o próprio CSV e pastas ignoradas como dependências, ambientes virtuais e material de trabalho em `art`; não é um inventário integral de todo o disco.

**Estado de entrega:** protótipo solo 0.6.0 publicado e documentado; MMO, expansão integral de sistemas e aprovação visual permanecem pendentes.
