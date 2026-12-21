# Floresta dos Ecos — 0.39.1

## Direção visual preservada
A revisão retoma o sistema de pixel art nativo dos capítulos I/II para os monstros, sem alterar a Aurora, os capítulos anteriores ou a direção isométrica. `forest-creatures.js` usa `AuroraCreatures.pixels` e `blit`: mesma rasterização, contornos seletivos, pixel nativo, sombras, flash de impacto e frio.

A reação dos inimigos de distância agora tem um intervalo visível antes de retomarem o combate; a mira acompanha Aurora.

As oito espécies recebem ciclos de repouso (4), marcha (6), preparação (4), ataque (5), recuperação (4), além de telegráfico, reação a dano e conjuração quando aplicáveis. Os membros, asas, cabeça, corpo e arma se movem em quadros próprios; não são duas imagens inteiras oscilando. O Cerval conserva três paletas/fases e conjuração. O atlas anterior de criaturas deixa de ser carregado. A textura dos sprites não substitui os testes visuais de qualidade artística.

Rios usam curvas e larguras variáveis, com leito, margem rochosa, água profunda e rasa; terreno ganha trilhas curvas, pedras irregulares, relevo, raízes nas bordas e alvenaria com musgo. Pontes recebem tábuas, veios, pregos, cordas e sombras. Corrigida a posição da ponte nas duas orientações. A queda de água retangular que se prolongava até a borda da tela foi retirada. Árvores e adereços existentes são preservados.

## Puzzles e rotas
- **Círculo das Sementes:** Água → Folha → Raiz. A comporta da Nascente baixa o circuito oeste. Revela as entradas do Relicário das Raízes pela Toca dos Espinheiros e pelo Portão da Chuva Perdida.
- **Santuário das Estações:** Raiz → Folha → Água. A comporta das Estações baixa o circuito leste. Revela a Gruta Atrás do Véu pelas cachoeiras e o Poço do Luar pelo lago.
- As ordens aparecem nos registros existentes. Examinar a roda antes da resolução explica a ligação com os totens. Tentativa errada reinicia somente a sequência daquele puzzle.
- Drenagem de 5,2 segundos, com aceleração/desaceleração suaves, roda girando, grade subindo, corrente reduzindo e pedras reveladas. Só ao terminar a animação as duas extremidades das passagens são liberadas.
- Os circuitos são independentes. As rotas continuam abertas ao mudar de sala e revisitar durante a expedição. Recomeçar o capítulo restaura os puzzles; não há salvamento de expedição intermediária entre recarregamentos.
- A colisão e o desenho consultam a mesma curva e nível da água. O nível baixo reduz a área que atrasa Aurora; as pontes continuam secas. Salto ou dash não atravessam uma passagem ainda submersa.
- Pausar congela a drenagem. Não há câmera forçada nem interrupção do controle durante a animação.

## Áudio
Três eventos acompanham o mecanismo: destravamento/impacto inicial, corrente e água durante o movimento, batente e acorde curto na descoberta. Usa as amostras já creditadas e síntese no motor existente, respeitando volume e silêncio. A ambiência de água acompanha o nível.

Corrigida também a entrega dos eventos de interação: eles ocorrem antes de o passo de combate zerar a lista de eventos, por isso agora aguardam na fila existente do capítulo. Isso evita perder o som inicial da comporta e os sons de outras interações, sem repetir os eventos no quadro seguinte.

## Validação
- `npm test`: lógica, colisão, progressão, reinício, revisita, independência dos circuitos, áudio entregue uma vez e área molhada.
- `npm run check`: sintaxe, incluindo o novo módulo de sprites.
- `npm run test:forest-sluices`: navegador com áudio desbloqueado, interação real por F, água alta/baixa, bloqueios, pausa, duas sequências, revisita e movimento reduzido; verifica quadros distintos de todas as espécies e que o atlas antigo não é carregado.
- `npm run test:forest`: renderização das 23 salas, portal real, chefe e retorno.
- `npm run test:web-current`: regressão de controles, diário, progressão e combate Web.

O balanceamento da campanha e a aprovação artística continuam sujeitos à avaliação em partidas humanas.
