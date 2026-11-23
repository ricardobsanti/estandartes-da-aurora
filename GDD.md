# Estandartes da Aurora

## Documento de concepção e desenvolvimento — v1.0

**Data:** 23 de novembro de 2026  
**Nome provisório:** Estandartes da Aurora  
**Gênero:** MMORPG indie de fantasia épica em pixel art  
**Plataforma principal:** navegador de computador, sem instalação obrigatória  
**Modelo:** gratuito para jogar, com monetização cosmética  
**Idioma inicial:** português brasileiro  
**Estado:** proposta de jogo; os sistemas abaixo são requisitos de projeto, ainda não implementados.

> Um mundo antigo está perdendo a memória. Entre cidades acolhedoras, florestas ancestrais e fortalezas esquecidas, aventureiros de diferentes povos precisam reconstruir uma aliança que já falhou uma vez.

## 1. Visão do jogo

### Direção atual obrigatória — atualização de 23/11/2026

**O jogo precisa incorporar as mecânicas e a linguagem de animação do Moonlighter instalado neste notebook. Moonlighter é a referência prática principal para jogabilidade, movimentação, combate, animações e menus; não basta uma semelhança superficial de pixel art.** A instalação de referência está em `C:\Program Files (x86)\Steam\steamapps\common\Moonlighter`, e o material de análise está em `C:\Projetos\Moonlighter-Analise`.

A continuidade deve estudar e documentar o comportamento observado nessa instalação: caminhada e parada, direções e poses, preparação/impacto/recuperação dos golpes, encadeamento, esquiva, reação ao dano, inimigos, interação com objetos e abertura, navegação e fechamento dos menus. Comparar animações e tempos de ação com o jogo de referência antes de considerar a implementação concluída. Metadados ajudam o estudo, mas não substituem observar as ações em funcionamento.

As mecânicas devem ser reimplementadas com código e recursos próprios e adaptadas ao mundo multiplayer. Preservar PC com teclado/mouse e celular com joystick virtual, ambos em paisagem. Comportamentos incompatíveis com um mundo compartilhado, como pausar toda a simulação ao abrir a mochila, precisam de adaptação explícita. A referência não autoriza incorporar gráficos, sons ou código proprietário ao projeto.

Essa direção prevalece sobre descrições anteriores deste documento quando houver conflito. GUIDUS ONE continua como referência complementar de pixel art e experiência de ação; ARCMMO e Ragnarok orientam o componente social, as classes e a progressão MMO. A implementação atual ainda não atende integralmente a esse requisito e depende de aprovação do usuário.

### Visão inicial preservada

Criar um MMO que transmita imediatamente a sensação dos prints fornecidos de ARCMMO: personagens pequenos e expressivos em pixel art, câmera elevada, vegetação abundante, cidade medieval acolhedora, interface com dourado e pergaminho, praça social movimentada, equipamentos visíveis e evolução de classe apresentada por sprites.

A experiência deve combinar essa direção visual com os elementos desejados do Ragnarok clássico da época da Level Up: explorar mapas, distribuir atributos, escolher habilidades, formar grupos, caçar monstros, procurar equipamentos raros, negociar e pertencer a uma guilda.

A história deve ter o peso de uma fantasia épica como O Senhor dos Anéis: povos com passados extensos, jornadas perigosas, reinos em decadência, amizade, sacrifício e esperança diante de uma ameaça antiga. O universo, os personagens, a mitologia, os mapas e os recursos artísticos serão próprios.

**Promessa ao jogador:** entrar pelo navegador, encontrar outras pessoas em uma cidade viva e construir um herói reconhecível pela classe, aparência, conquistas e relações.

### Pilares

1. **Mundo compartilhado:** jogadores reais se encontram nas cidades e nas áreas de aventura.
2. **Identidade de classe:** cada evolução muda habilidades, silhueta, equipamentos e função em grupo.
3. **Progressão com escolhas:** atributos, especializações e itens permitem mais de uma build viável.
4. **Fantasia acolhedora e épica:** a cidade oferece descanso; além dos portões existe perigo.
5. **Cooperação valiosa:** jogar sozinho funciona, mas grupos abrem novas estratégias e desafios.
6. **Acesso simples:** abrir um link, entrar na conta e continuar o progresso salvo no servidor.

## 2. Referências visuais e limites do material recebido

Os sete prints enviados são a referência visual principal. Eles mostram cadastro, criação e seleção de personagem, aviso de atualização, praça com NPCs, recompensa e inventário/equipamento. Não mostram combate em campo; a proposta de combate deste documento é uma decisão de design.

| Referência recebida | Características a reproduzir na composição do novo jogo |
| --- | --- |
| Cadastro | Fundo quase preto, mapa escurecido, apresentação à esquerda, formulário à direita, contornos dourados e textos claros |
| Criação de herói | Classes em coluna à esquerda, personagem grande ao centro, ficha em pergaminho à direita e evoluções com sprites |
| Seleção de herói | Praça de pedra, pedestais rúnicos, personagens visíveis, céu com névoa e ação principal dourada na parte inferior |
| Aviso de atualização | Painel vertical claro, mundo escurecido atrás e botão de confirmação evidente |
| Praça | Grande área pavimentada central, marco monumental, NPCs distribuídos por função, árvores nas bordas e edifícios medievais |
| Recompensa | Item em destaque no centro, nome legível, descrição curta e confirmação |
| Inventário | Janelas de pergaminho lado a lado, personagem equipado à esquerda e grade de itens à direita |

**Fidelidade pretendida:** preservar a linguagem visual, as proporções relativas dos elementos, a organização das telas e a sensação de MMO dos prints. Criar sprites, monumentos, emblemas, nomes, música e mapas próprios. Os prints são referência de composição, não arquivos de arte prontos para incorporar.

**Informações pessoais:** nomes de conta, e-mail, data de nascimento e conversas visíveis nos prints não fazem parte do conteúdo do novo jogo.

## 3. Universo: o continente de Véspera

### 3.1. A origem

Os povos de Véspera acreditam que o mundo começou quando o vento atravessou as raízes de uma árvore sem nome. Desse encontro nasceu a Primeira Canção, que deu forma aos rios, às montanhas e à lembrança dos seres vivos.

Séculos depois, sete cidades ergueram os Faróis de Memória: torres que guardavam histórias, juramentos e caminhos. Os faróis não impediam guerras, mas asseguravam que nenhum povo pudesse apagar completamente a existência de outro.

Durante a Guerra das Cinzas, os reis tentaram transformar essa rede em uma arma. O guardião e historiador **Orven**, encarregado de proteger os registros dos mortos, descobriu como retirar uma lembrança do mundo. Diante de séculos de violência, concluiu que a paz só existiria quando ninguém pudesse lembrar suas perdas.

Ele apagou a cidade de sua própria infância. Casas, ruas e habitantes permaneceram, mas ninguém reconhecia seus nomes. Assim nasceu o **Silêncio**, uma força que desfaz vínculos antes de consumir a matéria.

### 3.2. O conflito atual

Dos sete faróis, apenas três continuam acesos. Estradas desaparecem dos mapas. Túmulos ficam sem inscrição. Soldados retornam das fronteiras sem reconhecer suas famílias. Criaturas atingidas pelo Silêncio repetem movimentos de vidas que já esqueceram.

A cidade de **Porto das Lanternas** reúne refugiados e representantes de povos que ainda desconfiam uns dos outros. Sua nova aliança não possui um rei único: cada companhia de aventureiros leva um estandarte com uma história que jurou preservar.

Orven, agora chamado **O Regente Vazio**, prepara a Última Quietude: um ritual que apagará a memória coletiva e encerrará toda resistência.

### 3.3. Papel do jogador

O personagem começa como um viajante comum que chega a Porto das Lanternas trazendo um objeto cujo antigo dono já não consegue recordar. Ao ajudar um bairro atingido pelo Silêncio, descobre que juramentos feitos e cumpridos em conjunto conseguem estabilizar lembranças.

Essa capacidade pertence a muitos aventureiros. A narrativa reconhece a existência de milhares de jogadores: a aliança depende de companhias, expedições e guildas, em vez de um único escolhido.

### 3.4. Tom narrativo

- Estradas antigas, ruínas, canções, bibliotecas e inscrições contam partes da história.
- Pequenas ações importam: escoltar um ferreiro pode salvar a produção de um assentamento.
- Povos possuem divergências internas; origem não determina bondade ou maldade.
- O inimigo oferece uma tentação compreensível: esquecer a dor também elimina o amor e a identidade.
- Humor, festas, pesca e amizades equilibram os momentos sombrios.
- O final da campanha inicial resolve uma ameaça regional e abre uma nova frente do conflito.

### 3.5. Povos jogáveis

| Povo | Identidade | Aparência e cultura |
| --- | --- | --- |
| Caminhantes | Humanos das estradas e cidades livres | Diversidade de tons de pele, penteados, roupas de viagem e heráldica |
| Silvanos | Comunidades ligadas às matas antigas | Orelhas alongadas, tecidos naturais, madeira entalhada e tradições orais |
| Petrianos | Povos das fortalezas subterrâneas | Estatura baixa, corpos robustos, tranças e metal trabalhado |
| Ribeirinhos | Pequenos navegadores e cultivadores | Estatura baixa, roupas práticas, hospitalidade e memória musical |

Origem altera aparência, diálogos e pequenas cenas culturais. Todas as classes estão disponíveis para todos os povos. Bônus raciais de combate ficam fora da primeira versão para preservar a liberdade de escolha.

## 4. Campanha principal

| Ato | Região | Acontecimento principal | Conclusão jogável |
| --- | --- | --- | --- |
| I — As lanternas ainda ardem | Porto das Lanternas e Campos do Junco | Pessoas começam a esquecer um bairro inteiro | Resgatar moradores e recuperar o Livro dos Nomes |
| II — O bosque que não responde | Bosque dos Sinos | Guardiões da floresta atacam antigos aliados | Restaurar três marcos e enfrentar o Cervo Oco |
| III — Sob as raízes da montanha | Minas de Ferrabruma | A forja ancestral produz armas sem dono | Libertar trabalhadores e derrotar o Ferreiro Sem Rosto |
| IV — A estrada dos estandartes | Passo dos Juramentos | Povos rivais precisam proteger uma caravana conjunta | Escoltar refugiados e defender uma fortaleza |
| V — A primeira aurora | Farol de Namar | Um emissário tenta extinguir outro farol | Vencer o Arauto da Quietude e reacender a torre |

O Regente Vazio permanece como ameaça de longo prazo. A campanha inicial termina com uma vitória significativa, sem exigir que o lançamento contenha todo o continente.

### Personagens centrais

- **Mestra Ivara:** cartógrafa e primeira guia do jogador; registra caminhos que mudam durante a noite.
- **Brena Ferralume:** ferreira petriana; reconhece pessoas pelo trabalho que fizeram juntas.
- **Sovel:** guardião silvano que teme que restaurar os faróis repita os erros dos antigos reis.
- **Tomi das Balsas:** mensageiro ribeirinho; usa canções para transportar informações entre cidades.
- **Capitã Maela:** organiza as companhias e conhece o custo humano de cada expedição.
- **Orven, o Regente Vazio:** antagonista que tenta eliminar o sofrimento apagando a própria capacidade de lembrar.

## 5. Classes e evoluções

### 5.1. Estrutura geral

O jogador escolhe uma das seis classes na criação. Todas passam por um prólogo breve que ensina movimento, combate, equipamento e interação social.

Há dois níveis separados: **nível de personagem**, que aumenta atributos e acesso ao conteúdo, e **nível de ofício**, que concede pontos de habilidade da etapa atual.

| Etapa | Requisito inicial de balanceamento | Resultado |
| --- | --- | --- |
| T1 — Iniciação | Personagem nível 1 | Classe inicial, função básica e habilidades introdutórias |
| T2 — Especialização | Personagem 20 + ofício T1 15 + missão de classe | Escolher uma entre duas ramificações |
| T3 — Maestria | Personagem 45 + ofício T2 25 + prova cooperativa ou alternativa solo | Evolução da ramificação escolhida |
| T4 — Ascensão | Personagem 75 + ofício T3 30 + jornada de ascensão | Nova aparência, habilidade assinatura e título |

**Limite inicial planejado:** personagem 80. Os números são parâmetros de protótipo, sujeitos a teste de ritmo e balanceamento.

As duas ramificações são alternativas. O jogador não desbloqueia ambas simultaneamente. As habilidades anteriores permanecem; o ofício reinicia em cada etapa e seus pontos só podem ser gastos na árvore daquela etapa. Não há perda de nível do personagem nem renascimento obrigatório.

### 5.2. Árvore completa

| T1 | Caminho | T2 | T3 | T4 | Função principal |
| --- | --- | --- | --- | --- | --- |
| Espadachim | Proteção | Cavaleiro | Guardião dos Votos | Bastião da Aurora | Tanque, bloqueio e proteção de aliados |
| Espadachim | Ofensiva | Duelista | Mestre de Guerra | Lâmina do Alvorecer | Dano físico e pressão corpo a corpo |
| Arqueiro | Precisão | Caçador | Atirador Rúnico | Sentinela do Horizonte | Dano à distância, crítico e armadilhas |
| Arqueiro | Natureza | Batedor | Guardião do Bosque | Vigia das Raízes | Mobilidade, controle e companheiro animal |
| Arcanista | Elementos | Elementalista | Mestre das Tempestades | Arconte Celeste | Dano mágico em área e combinações elementais |
| Arcanista | Runas | Tecelão Rúnico | Cronista do Éter | Oráculo dos Instantes | Barreiras, enfraquecimentos e manipulação de recargas |
| Acólito | Luz | Sacerdote | Hierofante | Farol Vivo | Cura, proteção e recuperação de aliados |
| Acólito | Disciplina | Monge | Punho dos Juramentos | Avatar da Alvorada | Dano corpo a corpo e autossustentação |
| Ladino | Sombras | Assassino | Dançarino das Sombras | Espectro do Crepúsculo | Dano explosivo, veneno e furtividade |
| Ladino | Canção | Menestrel | Cantor de Epopeias | Voz dos Sete Caminhos | Suporte, controle sonoro e dano à distância |
| Artífice | Metal | Ferreiro de Batalha | Mestre de Engrenagens | Forjador de Estrelas | Dano físico, dispositivos e resistência |
| Artífice | Alquimia | Alquimista | Transmutador | Sábio da Primeira Chama | Frascos, suporte e controle de terreno |

São seis classes iniciais e doze caminhos finais. Essa é a visão completa de conteúdo; o protótipo implementa apenas parte dela, conforme a seção de produção.

### 5.3. Identidade e habilidades de cada classe

#### Espadachim

**Armas:** espada, lança, escudo ou espada de duas mãos.  
**Atributos mais relevantes:** força e vitalidade; destreza para consistência.  
**Habilidades T1:** Corte Firme, Guarda Alta, Provocação e Investida.

- **Bastião da Aurora:** acumula determinação ao bloquear. Usa **Estandarte Inabalável**, que protege uma área e reduz parte do dano recebido por aliados próximos. Não concede invulnerabilidade permanente.
- **Lâmina do Alvorecer:** alterna golpes curtos e pesados para abrir a guarda. Usa **Ruptura do Horizonte**, um golpe frontal telegrafado que consome a preparação acumulada.
- **Evolução visual:** couro e metal simples → armadura de companhia → placas com inscrições → escudo monumental ou espada com brilho de aurora.

#### Arqueiro

**Armas:** arco, besta e lança curta no caminho de natureza.  
**Atributos mais relevantes:** destreza, agilidade e sorte.  
**Habilidades T1:** Disparo Preciso, Flecha Dupla, Recuo e Marca da Presa.

- **Sentinela do Horizonte:** posicionamento, alcance e armadilhas. Usa **Chuva das Sete Trilhas**, uma sequência de disparos em área marcada.
- **Vigia das Raízes:** luta junto de um companheiro animal controlado por comandos simples. Usa **Pacto do Bosque**, combinando ataque do companheiro e raízes de contenção.
- **Evolução visual:** roupa de viajante → manto de caça → armadura leve rúnica → arco de madeira viva ou capa de folhas luminosas.

#### Arcanista

**Armas:** cajado, foco e grimório.  
**Atributos mais relevantes:** inteligência e destreza; vitalidade como escolha defensiva.  
**Habilidades T1:** Centelha, Lança de Gelo, Pulso Arcano e Meditação.

- **Arconte Celeste:** combina fogo, gelo e tempestade, com zonas de conjuração visíveis. Usa **Convergência Celeste**, que reúne efeitos elementais preparados.
- **Oráculo dos Instantes:** cria barreiras e altera janelas de ação. Usa **Segundo Guardado**, que absorve uma quantidade limitada de dano recente; não reverte inventário, mortes, loot ou transações.
- **Evolução visual:** túnica de aprendiz → vestes especializadas → símbolos orbitais discretos → manto estrelado ou runas de tempo.

#### Acólito

**Armas:** maça, cajado, símbolo sagrado ou manoplas.  
**Atributos mais relevantes:** inteligência e vitalidade no caminho de luz; força e agilidade no caminho de disciplina.  
**Habilidades T1:** Cura Breve, Golpe Devoto, Bênção da Estrada e Purificar.

- **Farol Vivo:** cura, remoção de condições e ressurreição com restrições de combate. Usa **Círculo da Lembrança**, área de recuperação sustentada enquanto se mantém exposto.
- **Avatar da Alvorada:** encadeia golpes para gerar fervor. Usa **Juramento em Chamas**, consumindo fervor em um ataque forte com recuperação parcial de vida.
- **Evolução visual:** vestes simples → símbolos de ordem → tecidos cerimoniais ou faixas de combate → halo rúnico ou marcas de luz nos punhos.

#### Ladino

**Armas:** adagas, espada curta, besta leve ou instrumento.  
**Atributos mais relevantes:** agilidade, destreza e sorte; inteligência pode beneficiar a build de suporte musical.  
**Habilidades T1:** Corte Rápido, Passo Furtivo, Distração e Golpe Oportuno.

- **Espectro do Crepúsculo:** procura aberturas e administra venenos. Usa **Passos sem Nome**, uma sequência curta de deslocamentos e ataques. Dano recebido revela a furtividade.
- **Voz dos Sete Caminhos:** transforma ritmo e posicionamento em suporte. Usa **Canção dos que Ficaram**, fortalecendo aliados enquanto mantém uma apresentação interrompível.
- **Evolução visual:** roupas de estrada → traje de infiltração ou músico → adereços de companhia → véu de sombra ou instrumento com cordas luminosas.

#### Artífice

**Armas:** martelo, ferramenta de combate, frascos e dispositivos.  
**Atributos mais relevantes:** força e vitalidade no metal; inteligência e destreza na alquimia.  
**Habilidades T1:** Martelada, Frasco Incendiário, Reparo de Campo e Dispositivo de Isca.

- **Forjador de Estrelas:** alterna combate direto e dispositivos temporários. Usa **Bigorna Celeste**, que instala uma estrutura de apoio com duração, vida e limite de unidades.
- **Sábio da Primeira Chama:** combina reagentes em zonas de fogo, névoa ou restauração. Usa **Grande Transmutação**, convertendo a mistura preparada em efeito de área.
- **Evolução visual:** avental e ferramentas → equipamento especializado → mecanismos ou recipientes rúnicos → forja portátil ou núcleo alquímico luminoso.

### 5.4. Regras de escolha e equilíbrio

- Classe, gênero, corpo e roupa são escolhas independentes.
- Cada caminho deve conseguir realizar missões solo por meio de dano básico e sobrevivência suficientes.
- Desafios de grupo valorizam proteção, suporte, controle e dano, sem tornar uma única classe obrigatória em todo conteúdo.
- Reconfiguração de atributos e habilidades é gratuita durante a iniciação; depois usa moeda comum, com custo limitado.
- Trocar de ramificação exige uma missão e reconfiguração da árvore. A primeira troca é gratuita; trocas posteriores têm intervalo e custo em moeda comum.
- Prévia das quatro etapas disponível antes de confirmar a classe e a ramificação.
- As missões de evolução testam a função da classe; a alternativa solo não exige equipamento de raid.
- Efeitos de controle possuem duração e resistência específicas para PvP.

## 6. Progressão, atributos e combate

### 6.1. Atributos

| Atributo | Efeito pretendido |
| --- | --- |
| Força | Ataque de armas físicas corpo a corpo |
| Agilidade | Velocidade de ataque e esquiva, ambas com limites |
| Vitalidade | Vida máxima, defesa física e resistência a condições |
| Inteligência | Poder mágico, cura e reserva de recurso |
| Destreza | Precisão, ataque de projéteis e redução limitada da conjuração |
| Sorte | Chance de crítico e efeitos secundários definidos em habilidades |

Fórmulas devem ser centralizadas no servidor e expostas em uma ficha compreensível. Sorte não altera probabilidades de recompensas pagas; não haverá venda de caixas aleatórias no escopo proposto.

### 6.2. Modelo de combate

- Combate em tempo real, com seleção de alvo, ataques básicos e habilidades com recarga.
- Movimento por clique e por WASD; clicar em NPC interage apenas quando estiver ao alcance.
- Habilidades direcionadas usam chão ou direção; habilidades de alvo exigem alcance e linha de visão.
- Ataque básico pode continuar contra o alvo selecionado. O jogador controla movimento, habilidades e consumíveis; não há progressão automática offline.
- Inimigos possuem aggro, perseguição limitada, retorno à origem e ataques especiais sinalizados.
- Chefes usam áreas perigosas, invocações e fases, evitando depender apenas de barras de vida maiores.
- Vida e energia são os recursos comuns. Determinação, fervor e preparações existem apenas nas especializações que os utilizam.
- Até oito habilidades ativas equipadas, mais atalhos separados de consumíveis.
- O servidor valida movimento, alcance, dano, recursos, recargas e morte.

### 6.3. Ciclo de jogo

**Entrar na cidade → encontrar objetivo ou grupo → explorar um mapa → combater e coletar → enfrentar um desafio → voltar, negociar e melhorar a build → explorar uma região mais perigosa.**

Sessões curtas devem permitir concluir uma tarefa ou uma rota de coleta. Sessões maiores podem incluir masmorra, expedição de guilda ou chefe regional. Não usar recompensas diárias obrigatórias para sustentar a progressão principal.

### 6.4. Morte

No início, o jogador retorna ao ponto seguro sem perda de itens. Em áreas avançadas, pode perder parte pequena da experiência acumulada no nível atual, sem perder nível ou experiência de ofício. O valor precisa ser testado antes da adoção. Instâncias oferecem tentativa de resgate por aliados e limites de ressurreição próprios.

## 7. Mundo, cidade e conteúdo

### 7.1. Porto das Lanternas

A cidade inicial deve ser o principal cartão de visita visual. Usar uma praça ampla com pavimentação irregular, jardins, árvores densas, bancas coloridas, caminhos claros, construções de pedra e madeira, muralhas e portão para o primeiro mapa de caça.

O marco central será um **campanário baixo cercado por um espelho d’água e lanternas**, com silhueta própria. É o ponto de encontro dos jogadores e de início de eventos.

| Área da cidade | Função |
| --- | --- |
| Praça do Campanário | Recepção, encontro e quadro de companhias |
| Rua das Bigornas | Forja, reparo, reciclagem e fabricação |
| Mercado das Velas | Lojas de jogadores, leilão e comércio NPC |
| Casa dos Caminhos | Missões, instrutores e evolução de classe |
| Jardim das Vigílias | Cura, história e eventos sociais |
| Pátio dos Juramentos | Treino, duelos consensuais e acesso à arena |
| Portão do Junco | Saída para a primeira região de aventura |

### 7.2. Regiões planejadas

| Região | Faixa de nível sugerida | Identidade | Chefe |
| --- | --- | --- | --- |
| Campos do Junco | 1–15 | Moinhos, riachos, pequenas ruínas e trilhas | Javali de Pedrâmbar |
| Bosque dos Sinos | 15–30 | Árvores antigas, pontes e sinos de vento | Cervo Oco |
| Pântano das Cartas | 25–40 | Vilas alagadas e mensagens perdidas | A Mensageira Afogada |
| Minas de Ferrabruma | 35–50 | Trilhos, fornalhas e galerias tomadas | Ferreiro Sem Rosto |
| Passo dos Juramentos | 45–65 | Neve, caravanas e fortalezas | Gigante das Bandeiras Rotas |
| Terras sem Eco | 60–80 | Estruturas incompletas e paisagens consumidas | Arauto da Quietude |

### 7.3. Conteúdo cooperativo

- Grupos de até cinco jogadores para mapas e masmorras.
- Masmorras iniciais de 15 a 25 minutos como meta de duração, com rotas e mecânicas próprias.
- Raids de dez jogadores apenas após estabilizar grupos e instâncias menores.
- Chefes regionais com contribuição individual e coletiva; o último golpe não determina sozinho a recompensa.
- Eventos públicos de defesa, escolta, reconstrução e resgate.
- Missões pessoais progridem individualmente; eventos públicos podem alterar temporariamente decoração, NPCs e serviços de uma região.
- Decisões narrativas individuais não podem apagar o progresso de outros jogadores no mundo persistente.

## 8. Itens, profissões e economia

### Equipamentos e loot

Slots: arma principal, mão secundária quando compatível, cabeça, corpo, mãos, pés, amuleto e dois anéis. Aparências cosméticas ficam em slots separados.

Raridades: comum, incomum, raro, épico e relíquia. Nome, ícone e moldura indicam raridade, sem depender apenas de cor.

Itens possuem nível requerido, tipo, atributos e, quando adequado, encaixes para **selos de memória**. Esses selos modificam comportamentos específicos: um ataque pode gerar proteção, uma armadilha pode durar mais ou uma cura pode remover determinada condição. Evitar bônus universais que tornem um único selo obrigatório.

Equipamentos de criaturas comuns podem ser negociáveis. Recompensas pessoais importantes e alguns itens de chefe se vinculam ao equipar ou obter, conforme regra mostrada antes da aquisição.

### Fabricação

Profissões: mineração, herbalismo, pesca, metalurgia, alquimia e culinária. Cada personagem pode desenvolver duas profissões de produção; coleta permanece acessível a todos.

A classe Artífice oferece estilo de combate e receitas temáticas, mas não monopoliza toda a fabricação. Outras classes podem aprender profissões e participar da economia.

Melhorias iniciais são determinísticas: consumir materiais melhora um item até o limite de sua categoria. O primeiro lançamento não destrói equipamentos por falha de refinamento.

### Comércio

- Uma moeda comum, provisoriamente chamada **coroas**.
- Mercado com busca, filtros, histórico básico e taxa de transação.
- Trocas diretas exigem confirmação de ambos; qualquer alteração invalida confirmações anteriores.
- Fontes de moeda: missões, combate e venda a NPCs.
- Saídas de moeda: fabricação, reparo, serviços, taxas e personalização comprável com coroas.
- Monitorar criação e consumo de moeda, concentração de riqueza e preços de materiais.
- Compra, venda e transferência devem ocorrer em transações atômicas no servidor.

## 9. Sistemas sociais e PvP

### Convivência

- Chat local, grupo, guilda, comércio e mensagens privadas.
- Lista de amigos, bloqueio, denúncia e ferramentas de moderação.
- Busca de grupo por atividade, faixa de nível e função desejada.
- Guildas com cargos, mural, emblema original e registro de movimentações do cofre.
- Banco compartilhado por conta, com restrições claras para itens vinculados ao personagem.
- Seis vagas de personagem gratuitas por conta no planejamento inicial.

### PvP

PvP é opcional. Começar com duelos consensuais e arena em equipes, com atributos de equipamentos normalizados. Manter builds e habilidades de classe relevantes.

Guerra de fortalezas entre guildas pertence a uma fase futura: objetivos de controle, horário anunciado, limites de participantes e regras de aliança precisam ser testados. Recompensas devem priorizar prestígio, decoração e cosméticos, sem garantir domínio econômico permanente à guilda vencedora.

## 10. Direção de arte

### 10.1. Mundo e câmera

- Personagens em pixel art 2D, com contorno legível, cabeças expressivas e equipamentos identificáveis.
- Câmera elevada em três quartos, com enquadramento semelhante ao da praça dos prints.
- Cenário feito com tiles e objetos desenhados para a mesma perspectiva; não tratar o mapa como uma grade isométrica de losangos obrigatória.
- Mundo predominantemente 2D, com ordenação de profundidade pelo ponto dos pés e camadas de altura explícitas.
- Árvores, telhados e objetos altos ficam parcialmente transparentes quando escondem o personagem local.
- Cidade em verdes, pedra cinza, madeira quente, telhados azulados e tecidos coloridos. Regiões ameaçadas perdem saturação de forma controlada.
- Névoa, chuva e partículas são discretas e possuem ajustes de intensidade.
- Evitar filtro global que borre os sprites. O fundo de seleção pode receber desfoque separado.

### 10.2. Especificação inicial dos recursos

| Recurso | Base de produção proposta |
| --- | --- |
| Tile lógico | 32 × 32 pixels |
| Personagem humanoide | Quadro de 64 × 64 pixels; armas e adornos podem ultrapassar a silhueta básica |
| Direções | Oito direções de movimento, com espelhamento apenas quando não prejudicar a leitura |
| Animações básicas | Parado, caminhada, ataque, conjuração, impacto e morte |
| Ícones | 32 × 32; versões ampliadas para tooltips e recompensas |
| Retratos | Arte original coerente com os sprites e com a mesma identidade de personagem |
| Escala | Amostragem por vizinho mais próximo e posições ajustadas para reduzir tremulação |

Separar corpo, cabelo, arma, roupa e alguns acessórios em camadas compatíveis. Validar o custo de animar seis classes, doze caminhos e todos os povos antes de produzir o conjunto completo.

### 10.3. Interface

Paleta inicial: fundo `#101518`, painel escuro `#24292D`, pergaminho `#E7DCBC`, texto escuro `#352C20`, dourado `#C89A42`, destaque claro `#F4D786` e confirmação `#65C59A`.

Usar títulos com serifa de fantasia e fonte legível no corpo do texto. Fonte pixelada pode aparecer em logotipo, números e pequenos destaques, sem comprometer diálogos ou chat. Contraste e tamanhos devem ser conferidos nas telas reais.

## 11. Especificação das telas

### 11.1. Entrada e cadastro

Cabeçalho discreto com marca, idioma e acesso à conta. Fundo com mapa original escurecido. Coluna esquerda apresenta a aventura em três passos; coluna direita contém o formulário dentro de um painel com borda dourada.

Entrada por e-mail e senha, recuperação e confirmação de e-mail. Login social pode ser adicionado posteriormente. Pedir apenas os dados necessários ao fluxo definido. Estados obrigatórios: carregando, erro de rede, campo inválido, conta já existente e confirmação pendente.

### 11.2. Criação de personagem

Composição principal em três colunas: lista das seis classes à esquerda, personagem animado ao centro e pergaminho de informações à direita. A ficha mostra função, dificuldade, armas e quatro sprites de evolução do caminho selecionado.

O jogador alterna entre prévia de T1 e de ascensão. **A prévia T4 não representa equipamento inicial.** Nome, povo e aparência ficam acessíveis na parte inferior ou em etapa própria. A ação principal deve descrever o próximo passo: “Personalizar herói” e, ao final, “Criar personagem”.

### 11.3. Seleção de personagem

Seis pedestais de pedra com inscrições próprias em uma praça enevoada. Vagas livres possuem indicação discreta. O personagem selecionado recebe iluminação e placa com nome, classe e nível. Na parte inferior: informações e botão “Entrar no mundo”.

Excluir exige confirmação explícita com nome do personagem e prazo de recuperação. Não colocar exclusão junto da ação principal sem separação visual.

### 11.4. HUD em jogo

| Posição | Conteúdo |
| --- | --- |
| Superior esquerdo | Retrato, nome, nível, vida, energia e condições |
| Lateral esquerda | Eventos e avisos recolhíveis |
| Superior direito | Minimapa, nome da região, inventário, som e menu |
| Lateral direita | Até três objetivos rastreados e avisos de pontos disponíveis |
| Inferior esquerdo | Chat com abas e controle de tamanho |
| Inferior central | Barra de habilidades e consumíveis |
| Borda inferior | Experiência do personagem e acesso ao progresso de ofício |
| Centro | Mundo, seleção de alvo e sinais de combate; manter área de jogo livre |

Referência de composição: 1920 × 1080. Adaptar a 1366 × 768 com painéis recolhíveis e a monitores ultrawide sem esticar sprites. Aumentar a área visível deve respeitar limites de câmera e visibilidade do servidor para não gerar vantagem indevida em PvP.

### 11.5. Inventário e equipamento

Duas janelas móveis lado a lado, como na referência. À esquerda, personagem animado e slots; à direita, grade, filtros, capacidade e moedas. Tooltips comparam atributos e mostram requisitos.

Oferecer ordenar, dividir pilha, equipar, favoritar e bloquear. Venda, descarte e reciclagem respeitam bloqueios. “Equipar recomendados” mostra a comparação e considera a build escolhida, sem presumir que maior raridade sempre é melhor.

### 11.6. Diálogos e recompensas

Diálogos em painel inferior de pergaminho com retrato original, nome do NPC e ação clara. Recompensas comuns usam aviso discreto. Ascensões, relíquias e grandes conclusões podem usar apresentação central com fundo escurecido e opção de reduzir animação.

### 11.7. Atualizações

Painel de notas com versão e tópicos curtos. Após leitura, manter histórico no menu. Aviso de manutenção deve informar tempo restante e impedir a abertura de instâncias que não poderão terminar antes da interrupção.

### 11.8. Controles e acessibilidade

Atalhos iniciais remapeáveis: WASD para movimento, clique para destino/interação, 1–8 para habilidades, Q/E/R para consumíveis, B inventário, C personagem, K habilidades, M mapa e Enter chat. Ao digitar no chat, atalhos de combate ficam suspensos.

Permitir escala de interface, redução de flashes, volume por categoria, indicadores de perigo com forma e cor, navegação por teclado nos painéis e descrição textual de ícones. Suporte móvel com toque é uma etapa posterior; o primeiro lançamento prioriza navegador de computador.

## 12. Áudio

Cidades usam temas suaves com cordas, flautas e pequenas melodias reconhecíveis. Florestas misturam sons naturais e silêncio; ruínas usam versões incompletas dos temas conhecidos. A ameaça pode ser percebida pela ausência de sons antes de aparecer visualmente.

Chefes têm sinais sonoros próprios para ações perigosas. A trilha é original e não reproduz melodias das referências. Áudio começa após interação do jogador, respeitando o comportamento dos navegadores.

## 13. Base técnica proposta

Esta seção define uma arquitetura inicial para avaliação de implementação. Não estabelece compatibilidade ou capacidade já comprovadas.

| Camada | Proposta |
| --- | --- |
| Cliente | TypeScript e renderização 2D acelerada, com Phaser como candidato inicial |
| Interface | HTML/CSS sobre o canvas para formulários e painéis que precisem de boa legibilidade |
| Rede | WebSocket com protocolo versionado e mensagens de tamanho limitado |
| Simulação | Servidor autoritativo com processos por zona e instâncias |
| Persistência | PostgreSQL para contas, personagens, inventário, missões e economia |
| Recursos estáticos | Armazenamento e CDN para mapas, sprites, áudio e versões de recursos |
| Operação | Logs estruturados, métricas, backups e restauração ensaiada |

### Requisitos de um MMO real

- Duas contas em navegadores distintos precisam enxergar movimento, combate e alterações compartilhadas.
- O navegador envia intenções; o servidor decide resultados e mantém o estado oficial.
- Visibilidade por proximidade limita mensagens enviadas a cada cliente.
- Reconexão recupera estado confirmado sem repetir recompensas ou transações.
- Itens possuem identificadores únicos e operações importantes usam proteção contra repetição.
- Estado local pode guardar preferências; progresso e inventário ficam no servidor.
- Mapas públicos suportam encontros entre jogadores; instâncias atendem grupos específicos.
- O número de jogadores por zona deve crescer a partir de medições. Não prometer milhares simultâneos sem teste.

### Metas iniciais de validação

- Buscar 60 FPS em uma configuração de referência documentada; oferecer redução de partículas e sombras.
- Experimentar simulação de servidor a 15–20 atualizações por segundo, com interpolação no cliente.
- Primeiro teste de carga: 50 jogadores ativos em uma zona, movimentando-se e usando habilidades.
- Próximo marco: 200 simultâneos distribuídos entre zonas, condicionado ao primeiro teste.
- Medir tempo de quadro, uso de memória, tráfego, latência de confirmação e tempo de simulação.
- Downloads por região, atlas de sprites e cache com versão para reduzir carregamentos repetidos.

### Segurança e continuidade

Autenticação, autorização e limites de requisição ficam no servidor. Senhas usam hash adequado; segredos não entram no cliente. Inventário, comércio, permissões de guilda e concessão de recompensas exigem validação própria.

Manutenção deve salvar o progresso, finalizar operações pendentes e permitir recuperação consistente. Backups precisam ser acompanhados por teste de restauração, não apenas por confirmação de que um arquivo foi criado.

## 14. Gratuidade e monetização

Toda a campanha, classes, evoluções e regiões de jogo planejadas são acessíveis gratuitamente. A loja pode vender roupas, efeitos visuais discretos, emotes, decoração de guilda e pacotes de apoio.

Não vender atributos, armas superiores, chances extras de loot, imunidade à morte ou acesso exclusivo à ascensão. Aparências pagas preservam a leitura de classe e não ocultam sinais de combate. O plano financeiro precisa considerar hospedagem, suporte e produção contínua antes de abrir o serviço publicamente.

## 15. Escopo de produção

### Etapa 1 — Protótipo visual navegável

**Entrega:** entrada demonstrativa, criação, seleção, praça explorável e inventário, com arte coerente e composição próxima dos prints.

Implementar uma classe, uma evolução em prévia, movimento, colisão, câmera, um NPC e uma sequência curta de missão. Login e jogadores simulados, se usados, devem ser identificados como demonstração. Esta etapa valida apresentação e controle; ainda não comprova um MMO.

### Etapa 2 — Protótipo multiplayer autoritativo

**Entrega:** duas ou mais contas reais compartilham praça e mapa de caça, com progresso persistente.

Implementar três classes T1 — Espadachim, Arqueiro e Acólito —, cinco inimigos comuns, um chefe, grupo, chat, inventário, equipamento, loot e reconexão. Usar recursos provisórios identificados quando a arte final não estiver pronta.

### Etapa 3 — Alfa de progressão

**Entrega:** jornada dos níveis 1–30, três classes iniciais com as duas opções T2, duas regiões e uma masmorra.

Adicionar economia básica, missões de classe, atributos, habilidades, trocas, ferramentas administrativas e testes de carga. Confrontar ritmo de evolução, consumo de materiais e variedade de builds com jogadores de teste.

### Etapa 4 — Expansão de classes e mundo

Adicionar as outras três classes T1 e seus caminhos T2, novas regiões, guildas e profissões. Produzir T3 e T4 por conjuntos completos e testados. A árvore integral é objetivo de conteúdo, não condição para validar o primeiro protótipo.

### Etapa 5 — Preparação para lançamento

Concluir o conteúdo anunciado para a versão, revisar onboarding, balanceamento, acessibilidade, segurança, recuperação e operação. Anunciar limites reais de nível, classes e regiões. Definir capacidade a partir dos resultados de carga e abrir acesso progressivamente.

**Fora do primeiro escopo:** guerra de castelos, raids, moradia, reprodução de mascotes, aplicativos nativos, mundo sem transições e suporte móvel completo.

Sem equipe, orçamento e disponibilidade definidos, não atribuir uma data de lançamento ao MMO completo.

## 16. Critérios de aceitação

### Aparência

- Ao comparar a praça com os prints, reconhecer câmera elevada, pixel art, vegetação densa, caminhos de pedra e distribuição legível de NPCs.
- Criação com lista de classes, prévia animada e ficha lateral de evoluções.
- Seleção com seis pedestais e personagem selecionado em destaque.
- Inventário e equipamento em janelas de pergaminho com grade e slots claros.
- Interface legível em 1366 × 768 e 1920 × 1080, sem sobrepor ações essenciais.
- Arte, música, mapas e identidade do novo universo consistentes entre telas.

### Jogabilidade e progressão

- Criar personagem, concluir missão, combater, obter item e equipá-lo sem comandos administrativos.
- Distribuir atributos e habilidades com efeito verificável no combate.
- Evoluir por uma missão de classe e identificar a mudança de aparência e função.
- Formar grupo, compartilhar um combate e receber recompensas conforme regras publicadas.
- Morrer, retornar e continuar sem corromper missão ou inventário.

### Multiplayer e operação

- Contas em dois dispositivos independentes enxergam ações compartilhadas.
- Atualizar a página preserva nível, itens e missões confirmados.
- Queda de conexão durante troca não duplica nem apaga itens.
- Repetir uma requisição de recompensa não concede o prêmio duas vezes.
- Cliente adulterado não consegue declarar dano, ouro ou movimento arbitrários.
- Reiniciar o servidor e restaurar um backup são procedimentos testados.
- Metas de desempenho são registradas com hardware, quantidade de jogadores e cenário utilizado.

## 17. Exemplo dos primeiros 30 minutos

1. O jogador cria a conta, escolhe um povo e examina as seis classes com suas evoluções.
2. Cria um Arqueiro T1 e chega a Porto das Lanternas com uma carta de destinatário apagado.
3. Mestra Ivara ensina movimento, interação e leitura de objetivos.
4. Uma visita breve apresenta mercado, banco e instrutor sem abrir todos os sistemas de uma vez.
5. No Campo do Junco, o jogador pratica ataque, recuo e uso de consumível.
6. Uma tarefa de resgate aproxima jogadores; formar grupo é sugerido, sem bloquear quem prefere continuar sozinho.
7. O grupo encontra um marco de memória corrompido e enfrenta um inimigo com ataque sinalizado.
8. Ao retornar, o personagem recebe uma arma simples, distribui pontos e descobre que a carta pertence a um bairro que a cidade esqueceu.
9. A próxima missão aponta para o Bosque dos Sinos e apresenta a primeira pista da campanha.

## 18. Diretriz para iniciar a implementação

> Desenvolver Estandartes da Aurora como MMORPG indie gratuito de navegador, com mundo compartilhado e servidor autoritativo. Usar os prints fornecidos de ARCMMO como referência principal de composição, pixel art, câmera, praça, criação de personagem e janelas de interface. Combinar essa apresentação com progressão por atributos, habilidades, caça, grupos e comércio inspirada na experiência desejada do Ragnarok clássico. Criar um universo próprio de fantasia épica sobre memória, juramentos e alianças. Começar pelo protótipo visual da etapa 1 e só considerar o multiplayer validado após os critérios da etapa 2. Implementar a árvore de classes em fases, mantendo a prévia das evoluções e distinguindo claramente recursos demonstrativos de sistemas funcionais.

## 19. Próximas decisões de produto

O documento já define uma base executável. Antes de produzir arte em volume, confirmar o nome definitivo, o tamanho da equipe, o orçamento de operação e o nível de fidelidade visual do protótipo. Registrar alterações como novas versões deste documento e manter as entregas anunciadas alinhadas ao conteúdo realmente disponível.
