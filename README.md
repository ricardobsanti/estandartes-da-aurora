# Estandartes da Aurora — revisão 0.4 (pixel art 2D)

A revisão 0.4 substitui o cenário por uma praça medieval detalhada e uma clareira de caça separada, ligadas pelo portão sul. Ambos os cenários usam pixel art 2D, com escala ampla semelhante à referência fornecida. Colisões e busca de caminho usam os dados de cada região em `dist/world-data.js`. Os saves antigos preservam a progressão e reposicionam o herói na praça na primeira entrada.

Esta revisão mantém a direção de pixel art 2D solicitada pelo usuário. A alternativa 3D foi descartada e não é carregada nem publicada. O foco atual é a avaliação de arte, interface, movimento, colisões e câmera; a aprovação do usuário ainda está pendente.

O arqueiro recebe o novo acabamento de arte para servir de referência visual, com folhas separadas de caminhada e disparo. As demais classes mantêm seus sprites LPC animados. As ilustrações da seleção foram uniformizadas; esta entrega não afirma que a revisão de arte das seis classes está aprovada.

Colisões agora usam um círculo nos pés, teste de todo o percurso e deslizamento pelas superfícies. As regiões das casas, bancas, fonte, jardins e muralhas foram traçadas sobre o mapa. Posições antigas que caírem dentro de um obstáculo são recuperadas para terreno livre próximo. A câmera antecipa suavemente o movimento e amplia até 8% durante o combate, retornando após o fim da atividade. Cliques e minimapa consideram esse zoom.

O cenário ganhou ondas e reflexos na água, sprays da fonte, vegetação ao vento, partículas das lanternas, fumaça da forja, borboletas e pássaros. A ferreira usa a animação de trabalho. O menu permite desligar o movimento dinâmico da câmera.

Primeira versão jogável do universo descrito em [GDD.md](GDD.md). RPG solo no navegador com cidade e campos de caça. Esta entrega valida arte, navegação e o ciclo inicial de jogo; ainda não é o servidor MMO.

## Executar

Instale Node.js e execute `npm run dev` nesta pasta. Abra `http://127.0.0.1:4173`. O jogo não precisa de dependências de produção nem de uma etapa de build. Os arquivos publicáveis estão em `dist/`.

## Conteúdo funcional

- Seis classes com aparência, arma, alcance e habilidade inicial.
- Até seis personagens salvos neste navegador, com seleção e retomada.
- Cidade, região de caça, quatro NPCs e uma sequência de missão.
- Movimento por WASD ou clique com caminhos suavizados, parada imediata e velocidade diagonal normalizada.
- Seis classes com oito quadros de caminhada em quatro orientações e sequências desenhadas de ataque ou conjuração.
- Seleção de inimigo, ataque básico automático, habilidade, ímpeto e poção.
- Javalis em três paletas e chefe com armadura, com animações de caminhada, ataque e morte, retorno e reaparecimento.
- Aproximação automática do alvo, preparação antes do disparo e cancelamento ao mover; criaturas se separam para evitar sobreposição.
- Vida, energia, experiência, níveis, moeda, compra de poções e descanso.
- Arma de missão que pode ser equipada e aumenta o ataque.
- Primeira ascensão de cada classe, liberada no nível 3 nesta demonstração.
- Inventário, ficha de personagem, mapa, minimapa, som e exportação de progresso.

## Controles

WASD ou setas: mover. Clique no chão: caminhar. Clique em criatura: selecionar e atacar quando estiver ao alcance. Espaço: ataque. 1: habilidade. 2: ímpeto. 3: poção. F: conversar. B: mochila. C: personagem. M: mapa. Esc: menu ou fechar painel.

## Persistência e limites

O progresso usa `localStorage`. É específico deste navegador e endereço; não sincroniza entre dispositivos. O menu oferece exportação de cópia JSON, mas importação ainda não está disponível. Limpar os dados do site apaga o progresso local.

A rede, login, chat entre jogadores, atributos distribuíveis, guildas e as evoluções T3/T4 ainda não foram implementados. A primeira ascensão altera título, bônus e aura; uma nova armadura específica está pendente. Há quatro orientações desenhadas para os sprites, com deslocamento em oito sentidos; diagonais usam a orientação cardinal predominante. Prioridade de controle: computador com teclado e mouse.

Cada mapa atual é uma imagem de cenário integrada à navegação, com áreas de colisão desenhadas no código. A produção de novos mapas deve migrar para camadas de tiles/objetos, para permitir oclusão de telhados, vegetação reativa e manutenção mais precisa.

## Verificação

`npm install` instala apenas as ferramentas de desenvolvimento. `npm test` verifica progressão, bônus e validação de nomes. `npm run test:browser`, com o servidor local aberto, usa Playwright e o Edge instalado para percorrer criação, missão, navegação, combate, recompensa, equipamento, ascensão e persistência após recarregamento. O caminho do Edge pode ser sobrescrito com `EDGE_PATH`.

Os testes de navegador usam entradas reais de mouse e teclado. O gancho `auroraDebug()` expõe somente uma cópia do estado para inspeção.

`npm run test:review` percorre cidade e floresta pelo portão sul, combate cinco criaturas, confere o mini zoom e seu retorno ao normal, entrega a missão, equipa a recompensa, realiza a ascensão e recarrega o save. `tests/physics-camera.test.cjs` cobre casas, fonte, contato diagonal, movimento rápido contra muralha, recuperação de posições, transição do zoom e equivalência entre coordenadas de tela e mundo.

`npm run test:movement` verifica quatro orientações, parada sem deriva, diagonais normalizadas e os pixels realmente renderizados dos oito quadros de caminhada e das poses de ataque das seis classes. `npm test` também verifica o relógio e a seleção direcional das animações.

## Referência de gameplay

Foi analisada a gravação fornecida pelo usuário, de 21,4 segundos, 3438 × 1396, 30 FPS. Observações: câmera ampla seguindo o herói, floresta densa e colorida, personagens pequenos, monstros legíveis, projéteis curvos, números de dano e apresentação de rank/recompensa. Não se inferiu arquitetura de rede ou regras completas a partir dessas imagens. A gravação e seus quadros não são distribuídos com o jogo.

A segunda gravação, `120456`, tem 24,17 segundos, 1708 × 794 e 30 FPS. Foram examinados o percurso e uma sequência com intervalos de 100 ms para observar postura, orientação e preparação de ataques. Ela motivou a substituição das poses estáticas da alfa 0.1 pelas animações por quadros.

## Arte e fontes

O cenário foi gerado para este projeto. Os personagens agora usam [Universal LPC Spritesheet](https://github.com/makrohn/Universal-LPC-spritesheet), com composição e recoloração local. Os inimigos usam [LPC Wild Boar](https://opengameart.org/content/lpc-wild-boar). As imagens derivadas mantêm CC-BY-SA 3.0, com autoria, originais e licenças incluídos. Os créditos estão acessíveis na tela inicial e no menu. Nenhum recurso de ARCMMO ou Ragnarok foi extraído. Cinzel e Inter: Google Fonts, licenças OFL incluídas. Veja [ANIMATIONS.md](ANIMATIONS.md) para os recursos e sua preparação.

## Próximos marcos

1. Expandir para oito orientações desenhadas e migrar mapas para camadas editáveis.
2. Servidor autoritativo e duas contas compartilhando cidade e combate.
3. Inventário e missões persistidos no servidor, com proteção contra duplicação.
4. Grupos, atributos, especializações alternativas e expansão gradual de conteúdo.
