# Floresta dos Ecos — polimento 0.39.3

## Escopo
Manter a proporção aprovada (560×312 unidades), as ilhas suspensas, estrelas cadentes, névoa, comportas, rotas e progressão; refinar o acabamento dos oito monstros e do ambiente. A Aurora e os capítulos anteriores preservam suas artes.

## Criaturas
O desenho geométrico anterior foi substituído por oito folhas de arte em pixel art, cada uma com 16 quadros: quatro repouso, oito locomoção e quatro poses de combate. Silhuetas e detalhes dão mais volume às patas, ombros, quadris, asas, carapaças, casca e galhadas. O chefe e o miniboss conservam escala própria; o Cerval mantém três tratamentos do núcleo e efeitos das fases.

A animação da marcha consulta a distância realmente percorrida pela criatura. Ficar parado ou encostar em um obstáculo não faz as patas continuarem correndo. Gelo e câmera lenta reduzem naturalmente a cadência junto com o deslocamento. A vespa mantém um ciclo próprio de asas no voo estacionário.

As poses acompanham os estados existentes do combate: antecipação, aceleração/contato e recuperação. No ataque de distância, o quadro de liberação coincide com o projétil real; fragmentos de projéteis pintados fora do corpo são descartados na importação. O Cerval prepara a conjuração durante o aviso e mostra a liberação/retorno ao criar a erupção.

O centro físico e a âncora do sprite são estáveis. A orientação tem tolerância para não piscar entre esquerda/direita em pequenos ajustes de direção. A última pose fica retida durante o desaparecimento da criatura. Sombras de contato têm duas camadas e tamanho por espécie; barras e altura dos efeitos de impacto acompanham a silhueta. Os desenhos usam nearest neighbor e pixels nativos; não há interpolação borrada entre poses nem rotação contínua do bitmap.

## Ambiente
Novos adereços substituem as formas provisórias: folhas arqueadas, musgo, troncos com veios, rochas fissuradas, arcos e ruínas com cantaria, totens de raízes, cogumelos e lanternas. O vento move a parte superior das plantas mantendo o apoio fixo. As árvores refinadas da 0.39.2 são preservadas.

O chão usa 16 variações pequenas de musgo, terra e pavimento com mistura nas bordas. As grandes manchas geométricas foram retiradas; os caminhos de terra acompanham apenas as saídas existentes.

Trilhas recebem fragmentos das pedras já usadas nos capítulos anteriores; margens ganham seixos e raízes; chão recebe vegetação baixa em agrupamentos e serapilheira. Os detalhes ficam concentrados nas margens e pontos de interesse para preservar a leitura do combate. A iluminação ambiente foi aberta levemente, a água reflete luz discretamente nas margens e pequenas trepadeiras quebram as faces rochosas sob a ilha.

A geometria da queda e do limite jogável é a mesma da 0.39.2, preservando o alinhamento isométrico. A ampliação das ilhas, os puzzles e os atalhos não são redesenhados nesta versão.

## Origem e recursos
[Arquivos e origem](../dist/isometrico/assets/forest/ORIGEM.md), [prompts integrais](../dist/isometrico/assets/forest/creatures-v3/PROMPTS.md). `image_gen` integrado produziu os PNGs originais. As novas imagens são carregadas apenas ao iniciar a floresta; o primeiro carregamento do capítulo fica maior e os arquivos depois podem ser reutilizados pelo cache do navegador. Falha de imagem mantém o aviso de carregamento e permite nova tentativa.

## Validação
- `npm test` e `npm run check`: lógica e sintaxe.
- `npm run test:forest-polish`: oito folhas/128 células, transparência, quadros de marcha, barra de vida, animação por distância/parada, movimento reduzido, locomoção real, reação ao impacto, três fases e capturas das salas.
- `npm run test:forest-visual`: ilha, contraste do vazio, plantas, cachoeira e câmera nas bordas.
- `npm run test:forest-sluices`: puzzles, pausa, áudio e passagens secretas.
- `npm run test:forest`: 23 salas, portal, conclusão e retorno.
- `npm run test:web-current`: regressão de controles, diário e combate Web.

A avaliação do acabamento artístico continua sendo feita no jogo; os testes funcionais verificam o carregamento, os estados e as regressões.
