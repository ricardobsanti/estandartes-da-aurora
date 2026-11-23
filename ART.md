# Histórico da direção de arte — alfa 0.1

**Atualização da alfa 0.2:** os atlas estáticos de personagens e criaturas abaixo foram substituídos no jogo por sprites animados autorais LPC. Eles permanecem como histórico de concepção. Consulte [ANIMATIONS.md](ANIMATIONS.md) para a arte atualmente utilizada. O cenário continua em uso.

Ferramenta utilizada: geração de imagens integrada, sem CLI nem chave de API do usuário. Os arquivos finais estão em `dist/assets/`.

## Cenário — vespera-map.png

Prompt: mapa jogável original de RPG de fantasia em pixel art, 1536 × 1024, vista elevada em três quartos, escala uniforme, sem horizonte nem interface. Cidade nos dois terços esquerdos, praça ampla de pedra, campanário com fonte turquesa, três casas medievais com telhados de ardósia azul na parte superior, mercado vermelho e dourado à esquerda, forja abaixo, jardins e lanternas. Portão à direita levando ao terço de campos, trilha de terra, ruína no nordeste e riacho no sudeste. Vegetação densa, detalhes de pixels, verdes jade e luz dourada. Não incluir personagens, texto ou marcas.

## Heróis — heroes-atlas-clean.png

Prompt: atlas transparente com seis personagens completos em grade regular de três colunas e duas linhas, uma classe por célula, mesma escala e linha dos pés. Cavaleiro de armadura azul e espada; arqueira loira de verde com arco; mago de violeta com cajado; clériga de marfim e dourado; ladino de roxo e carvão com adagas; artífice anão ruivo com martelo. Sprites chibi detalhados, proporção de cerca de 2,5 cabeças, fantasia acolhedora em pixel art, olhos expressivos e silhuetas legíveis. Sem cenário, texto ou moldura.

A primeira saída tinha transparência parcial de fundo inadequada. Foi editada pela mesma ferramenta para remover todo o fundo externo com alpha zero, preservando dimensão, posicionamento e roupas claras. Esse arquivo corrigido é o utilizado pelo jogo. A saída original fica apenas como material de trabalho local.

## Criaturas — monsters-atlas.png

Prompt: atlas quadrado transparente em grade 2 × 2. Besouro esmeralda com carapaça de folha e olhos dourados; javali marrom com musgo e presas; limo azul-esverdeado translúcido; chefe javali ancestral com placas de pedra âmbar, rachaduras douradas e presas grandes. Vista elevada em três quartos voltada para sudoeste. Pixel art detalhada, sem chão, cenário, texto ou interface, alpha zero fora das silhuetas. Recortes definidos no renderizador para respeitar a composição da saída.

## Animação e integração

O cenário é o fundo do mapa navegável. Heróis e criaturas são entidades independentes sobre ele. Sombras, auras, vento, brilhos d'água, projéteis e impactos são desenhados em canvas. As poses atuais são animadas por transformações; o atlas de animação por quadros é trabalho futuro.
