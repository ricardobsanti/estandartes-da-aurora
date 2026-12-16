# As Criptas de Véspera — 0.15.0

Revisão do cenário em resposta ao pedido de mais riqueza visual, vida e formas menos retas. As cinco salas usam uma seleção de 27 sprites dos pacotes **Isometric Dungeon Stone Tileset & Props** e **Isometric Forest Tileset**, de MRPI / MrPi19.

## Composição

- Pavimento feito com lajes desenhadas em pixel art, com rachaduras, fragmentos e trechos de terra exposta. Os caminhos ondulam entre ilhas de pavimento, em vez de cobrir a sala com uma grade uniforme.
- Colunas maiores, pedras e entulho, caixas e barris organizados em grupos de suprimentos abandonados.
- Paredes do fundo com coroamento irregular e pedras de topo separadas. A borda da frente alterna trechos de parede, blocos quebrados e escombros.
- Vegetação mais densa junto à alvenaria, com arbustos na cisterna. As plantas balançam e se afastam visualmente do herói.
- A paleta dos pisos e plantas é harmonizada em memória com os tons frios da cripta. Os PNGs originais permanecem intactos.
- Água, insetos, ratos, névoa, luzes e efeitos ambientais da 0.14 continuam ativos. O HUD cartoon foi preservado.

## Integração

`dist/isometrico/ruins.js` carrega a arte, prepara sua paleta e compõe piso, vegetação e bordas. O piso fica em cache; as plantas participam da ordenação por profundidade dos atores. As colunas usam o recuo de opacidade já existente quando encobrem o herói. Os suprimentos usam a física e a quebra das caixas existentes; as rochas maiores têm colisão.

Fontes e termos completos ficam em `dist/isometrico/assets/mrpi/CREDITOS.md`, `LICENSE.txt` e `forest/LICENSE.txt`, com crédito também em `/credits.html` e na entrada da expedição. A licença permite uso em jogos pessoais e comerciais, exige conservação dos avisos e proíbe distribuição como pacote de assets independente.

Fontes consultadas em 25/11/2026:

- https://mrpi19.itch.io/isometric-dungeon-stone-tileset-props
- https://mrpi19.itch.io/isometric-forest-tileset
- https://kenney-assets.itch.io/isometric-dungeon-tiles

O pacote Kenney foi considerado; esta revisão mantém os dois conjuntos do mesmo autor para maior coerência de perspectiva, escala e traço. Nenhum asset pago foi adquirido.

## Validação

- `npm test`: 43 testes passando.
- `npm run check`: verificação de sintaxe, incluindo `ruins.js`.
- `test:iso-adventure`: cinco salas conectadas, entradas e rotas livres, inimigos fora de obstáculos, navegação por teclado, três encontros, loot, portal final e joystick em celular emulado.
- `test:iso` e `test:iso-trial`: movimentação relativa à tela e câmara anterior sem regressões, incluindo oclusão das colunas e alinhamento de efeitos.
- Verificação adicional no navegador: os 27 sprites carregaram e os 12 suprimentos novos bloquearam antes do golpe, quebraram pela simulação de combate e liberaram a passagem. Relatório em `art/iso-15/assets-report.json`.
- Capturas e relatórios locais em `art/iso-15/` (ignorados pelo Git).

Não houve teste em celular físico. Esta revisão é visual e não implementa o servidor MMO.
