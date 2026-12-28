# Arte original — Floresta dos Ecos

Ferramenta: `image_gen` integrado ao Codex. Duas gerações PNG transparentes, 1536×1024. Referências visuais fornecidas pelo usuário orientaram a atmosfera; personagens e interface de outros jogos não são usados.

Arquivos finais: `props.png` e `creatures.png`, nesta pasta. O jogo recorta as células em canvas com nearest neighbor e remove pixels de alpha residual. Os arquivos gerados são preservados. Cenário, pontes transitáveis, água, iluminação e animação de sprites são compostos em `forest-art.js`.

## Especificações dos prompts usados

### props.png
Original production pixel-art sprite atlas for an isometric fantasy forest action RPG. Transparent background, 1536×1024, sixteen separate sprites in a 4×4 arrangement of 384×256 cells, no visible grid or borders. Each complete sprite fits its cell, feet centered near x192 y224. Hand-crafted crisp pixel clusters, thin colored outlines, no vector look, no blur. Consistent above-view 2:1 isometric perspective, moss and teal greens, warm amber accents. Inspired by lush forest ruins, waterfalls and bridges; original designs, no copied game characters or UI. Row 1: broad oak, evergreen, drooping willow, ancient hollow root tree. Row 2: lush ferns, flowering bush, orange mushrooms, fallen log. Row 3: mossy boulders, ruined stone doorway, broken wall and pillar, wooden amber rune totem. Row 4: timber footbridge, isolated rocky waterfall, lantern on stump, hollow woodland burrow. No text, labels or interface. Full silhouettes and clear separation between cells.

### creatures.png
Original production pixel-art creature atlas for the same isometric forest RPG. Transparent background, 1536×1024, 4×4 cells of 384×256 pixels. Eight creatures, two consecutive cells per creature, idle and clearly different attack pose. Full bodies contained in each cell, feet near x192 y224. Crisp pixel clusters, thin colored outlines, above-view isometric perspective, coherent moss/teal/amber palette, no blur/vector gradients, no text or UI. In order: briar moss wolf; armored bark boar; teal frog reed archer; amber wasp; living mushroom stump; orchid mantis; formidable wood-and-stone gorilla guardian with log club, miniboss; majestic ancient root-and-branch stag with cyan watery heart, final boss. Strong distinct silhouettes and readable attack poses. Original designs, not copied existing game characters.

## Revisão 0.39.1
O atlas `creatures.png` foi substituído no jogo por `../../forest-creatures.js`, com quadros nativos desenhados no mesmo rasterizador dos monstros dos capítulos I/II. O PNG permanece somente como histórico da 0.39.0 e não é solicitado na execução. Terreno, rios, ponte e comportas são desenhados em `../../forest-art.js`; o atlas `props.png` continua fornecendo árvores e adereços.

## Revisão 0.39.2 — floresta no vazio
`props.png` também deixa de ser carregado. Flores, samambaias, rochas, totens e adereços são desenhados em `../../forest-props.js` no rasterizador nativo dos capítulos anteriores. As copas geométricas intermediárias foram substituídas por `trees-void-v2.png`, gerado com `image_gen` integrado e preservado em PNG RGBA original. O motor recorta as células, amostra em 96×128 com nearest neighbor, remove alpha residual e anima a folhagem mantendo tronco/raízes fixos. A ilha, o céu, a névoa, os meteoros e a queda de água são compostos pelo motor.

[Prompt integral da nova arte das árvores](PROMPT-TREES-VOID-V2.md).

## Revisão 0.39.3 — criaturas e ambiente
As oito novas folhas originais estão em `creatures-v3/`: `loboMusgo.png`, `javaliCasca.png`, `sapoRibeiro.png`, `vespaAmbar.png`, `tocoVivo.png`, `louvaOrquidea.png`, `guardiaoPonte.png` e `cervalAntigo.png` (as duas últimas foram substituídas na 0.53.0 por `assets/guardiao.png` e `assets/cerval.png`, pintadas por `tools/battle-frames/`). Cada folha tem 1536×1024 e 16 células (quatro repouso, oito locomoção e quatro poses de combate). A arte usa `image_gen` integrado; os PNGs RGBA originais são preservados, e os recortes são importados pelo jogo em pixels nativos com nearest neighbor, âncora fixa e limpeza do alpha residual. Projéteis pintados e destacados são removidos dos quadros de pose para não duplicarem os projéteis reais do combate.

`scenery-v3.png` contém 16 adereços de floresta, também gerados com `image_gen` integrado: musgo, pedras de margem, flores, seixos, samambaias, sinos de luz, cogumelos, tronco, rochas, arco, ruína, totem, ponte, nascente, lanterna e toca. O motor usa os elementos de cenário e mantém a ponte/comporta funcional desenhada no mundo. Todos os recortes recebem tamanho nativo definido; o vento conserva a base das plantas fixa.

[Prompts completos e arquivos finais da 0.39.3](creatures-v3/PROMPTS.md).

`ground-v3.png` fornece 16 texturas de musgo, terra e pedras. O motor recorta os diamantes em 64×32 pixels nativos, suaviza a junção por alpha e os aplica somente dentro do solo da ilha. Este atlas também foi gerado com `image_gen` integrado e seu prompt está no mesmo documento da revisão.


## Revisão 0.39.5 — marcos e composições
`landmarks-v5.png` é uma arte original gerada com `image_gen` integrado em PNG RGBA, 1536×1024, com 16 células. Inclui duas tendas remendadas, marco de madeira retorcida, duas nascentes de rocha, parede arruinada, torre, estátua, altar, raízes, carroça, poço, tronco luminoso, ruína de ponte, vitral e portão. O motor recorta em 128×86 pixels nativos, limpa o alpha residual e preserva o original. Água, brilho, fumaça e pequenas ondulações da lona são animados pelo motor; a arte não contém água caindo sem origem.

[Prompt integral e arquivo final](PROMPT-LANDMARKS-V5.md). As composições de cada uma das 23 salas estão em `../../forest-setpieces.js`.


## Revisão 0.39.6 — estrutura e animação
`islands-v6.png` contém quatro ilhotas originais geradas com `image_gen` integrado em RGBA transparente. O original 1536×1024 é preservado; os recortes recebem 128×86 pixels nativos, tonalização distante e oscilação discreta. [Prompt integral](PROMPT-ISLANDS-V6.md).

`forest-postcard-v6.png` é uma renderização do próprio cenário do Véu das Cachoeiras, em 960×432, sem HUD. Substitui o desenho simplificado no caderno de expedições. Não foi gerado por IA.

As árvores continuam usando `trees-void-v2.png`, mas a animação deixou de alternar silhuetas inteiras ou deslocar faixas horizontais: conjuntos de folhas são separados por cor/posição e transladados como grupos rígidos, sobre uma copa interna escura. Tronco, raízes e galhos permanecem estáveis. Os testes comparam regiões de madeira e raízes ao longo do ciclo.


## Revisão 0.39.7 — paredes em ruínas
A alvenaria, as raízes, o musgo, as folhas e as lanternas são desenhados pelo rasterizador do jogo em `forest-walls.js` (módulo retirado na 0.50.0), sem novos assets de IA. `forest-postcard-v7.png` é uma renderização real do cenário revisado, sem HUD, gerada por `tools/render-forest-postcard.cjs`. A versão anterior da miniatura permanece preservada.


## Revisão 0.39.8 — água e travessias
Água, espuma e respingos são desenhados pelo renderer nativo em `../../forest-water.js`, sem novos assets externos. O som de correnteza combina três camadas de ruído filtrado no motor Web Audio existente e segue o barramento de ambiente, os volumes e o estado de som do jogo. `forest-postcard-v8.png` é uma renderização real do cenário revisado, feita pelo mesmo utilitário da versão anterior. As miniaturas anteriores são preservadas.


## Revisão 0.39.9 — contato com o cenário
Ondulações e respingos são desenhados em pixels nativos pelo módulo de água. Os passos usam as amostras existentes e síntese no motor Web Audio, sem novos arquivos externos. `forest-postcard-v9.png` atualiza a renderização real do cenário com as novas posições e curvas de rio. Não há novos assets de IA nesta revisão.

## Revisão 0.50.0 — paredes de mata
Os muros de ruína foram substituídos por cenários próprios de cada sala, desenhados ponto a ponto em `../../forest-scenery.js`, sem novos assets de IA. O chão também passou a ser calculado pelo jogo; `ground-v3.png` deixou de ser usado no piso.
