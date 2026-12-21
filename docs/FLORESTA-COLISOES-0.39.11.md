# Floresta dos Ecos — 0.39.11

## Colisões e circulação

- Árvores usam bases retangulares no piso, ajustadas ao tronco/raízes e ao ponto de ancoragem do desenho; a copa não vira uma parede invisível.
- As bases dos monumentos acompanham a orientação e o contato com o chão.
- A borda retangular aceita contato exato: o teste das paredes/portas decide quando atravessar o limite, evitando uma faixa que prendia Aurora por arredondamento.
- A aproximação do rio às portas foi afastada mais suavemente para preservar uma entrada seca também para monstros grandes.
- A Ponte das Raízes ganhou espaço entre árvore e fragmento de parede. Totens e outros obstáculos deixam margem suficiente junto ao tablado; continuam interativos.
- Navegação usa células menores para criaturas grandes na Floresta. Quando Aurora fica junto a uma base, o monstro procura um ponto próximo que comporte seu tamanho, sem tentar ocupar o espaço menor da protagonista.
- Entradas verificam também sólidos, além da água, antes de posicionar Aurora.

## Objetos na frente da câmera

O vídeo enviado mostra a árvore quase desaparecendo atrás de Aurora. Na Floresta, a transparência agora tem transição gradual e mantém pelo menos 58% de opacidade. Só a protagonista aciona esse recurso; a silhueta pintada do sprite determina a sobreposição, incluindo monumentos espelhados. A opacidade volta ao normal ao sair. Os capítulos anteriores conservam o comportamento existente; a opção de movimento reduzido faz a transição diretamente.

## Miniatura

Vitral em três arcos com árvore ancestral, lua, rio turquesa, armação escura e reflexos animados. Usa a mesma resolução nativa de 128×58 pixels, paleta em degraus, textura e cadência das miniaturas dos capítulos anteriores. Sem novos assets ou licenças externas.

## Validação

Testes de colisão rápida nas bases das 23 salas, pulo/esquiva/ataque, recuo dos oito tipos de monstros, rotas para entradas, pontes com raios de 6 a 17 unidades e água alta/baixa. Teste de perseguição com alvo junto à árvore. Navegador: transparência/restauração, inimigos sem apagar objetos, travessias e comparação animada dos três cartões.
