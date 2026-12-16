# Composição da cisterna, baú e tipografia — 0.17.0

Registro histórico: o baú gerado desta revisão foi rejeitado pelo usuário e substituído por sprites nativos do Moonlighter na [revisão 0.18](PIXEL-ART-0.18.md). A arte e seu prompt foram arquivados em `art/iso-18/archived/`; não são carregados pelo jogo atual.

Correções solicitadas após a revisão 0.16:

- Cinco poças pequenas e separadas, em vez das duas superfícies grandes. A área aproximada total de água é inferior a 4% do chão. Seus contornos ficam fora da base da fonte e do baú.
- A fonte permanece no lugar, sobre uma composição de quatro lajes secas. As poças ficam entre trechos do pavimento, com poucos reflexos e ondulações proporcionais à sua escala.
- Nova arte do baú, fechado e aberto: madeira texturizada, ferragens, rebites, cantoneiras, fechadura com emblema solar e forro interno. Os dois estados usam o mesmo recorte, largura e linha dos pés. A arte é preparada em 48×48 por estado e renderizada sem suavização.
- Avisos de coleta usam **Pixelify**, a mesma família da tecla “Espaço”, com contorno e resolução de tela. A fonte continua pixelada e legível; o tamanho mínimo é 14 px.
- Nomes das passagens, como “Vigília”, também usam Pixelify na camada do HUD. A posição acompanha a projeção isométrica e a câmera; o texto não passa pela névoa nem pela ampliação do canvas do cenário. O cartão de entrada das salas já utiliza a mesma família.

## Arte e referências

A nova arte foi gerada com a ferramenta integrada **imagegen**, sem CLI e sem chave de API do usuário. Arquivo incorporado ao jogo: `dist/isometrico/assets/chest-crafted-0.17.png`. O prompt completo está em [chest-crafted-0.17.md](../dist/isometrico/assets/chest-crafted-0.17.md). A imagem original gerada foi conservada.

Foram consultadas as capturas locais de Moonlighter em `C:\Projetos\Moonlighter-Analise\observacao` e as apresentações dos pacotes [Stonebit Dungeon Tileset](https://stonebit-studio.itch.io/dungeon-tileset-3232-pixel-art) e [Pixel Dungeon Delve](https://kiro-hitsugi.itch.io/pixel-dungeon-delve). Serviram como referência de composição, escala de detalhes e separação entre elementos de chão e mobiliário. Nenhuma imagem desses jogos ou pacotes foi incorporada nesta revisão.

## Verificação

- `npm test`: 43 testes de lógica.
- `npm run check`: sintaxe.
- `npm run test:details`: coleta real, mensagens pixeladas, nomes de passagem no HUD, duração dos avisos, poças menores que 4% do piso e bases da fonte/baú fora da água; capturas no PC e celular emulado.
- `npm run test:iso-adventure`: portas, rotas, encontros e conclusão nas cinco salas.

Capturas e relatórios em `art/iso-17/`, ignorados pelo Git. Não houve teste em aparelho físico.
