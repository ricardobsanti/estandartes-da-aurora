# Floresta dos Ecos — 0.39.4

A revisão mantém os limites de 560×312, os puzzles de comportas, a progressão e os sprites originais da 0.39.3.

## Combate
A direção normalizada do bote agora é preservada durante todo o ataque. Antes, o vetor era substituído pelo deslocamento do quadro anterior, alterando sua magnitude. A velocidade usa uma curva de aceleração/frenagem com integral unitária para preservar aproximadamente o alcance nominal. Antecipação, peso, recuo e aterrissagem são deslocamentos inteiros dos quadros existentes, sem deformar os sprites. Impactos exibem partículas curtas de casca ou folhagem e reação orientada pelo golpe. A opção de movimento reduzido elimina esses deslocamentos e partículas adicionais.

## Ambiente
Ilhas secundárias têm estratos, raízes, vegetação e gotejamento, com oscilação lenta de 3–4 pixels; a ilha jogável continua fixa. Arcos de pedra são construídos no plano correto de cada porta, com pilares ancorados no mesmo piso. Poças rasas possuem margens de musgo, resíduos e ondulação. Nascente, Bosque dos Troncos Ocos, Mirante e Acampamento ganham córregos decorativos que desembocam na margem real. Gotas caem pela borda frontal para o vazio. A água decorativa é independente dos puzzles e não altera o dano ou a colisão.

## Sombras e ocupação
Árvores projetam sua silhueta comprimida sobre o piso, com penumbra fragmentada da copa e contato mais escuro nas raízes. Objetos recebem contato e sombra curta. As sombras são recortadas pela ilha e não pintam o vazio. Pequenos abrigos, caixas, barris, ferramentas e sinalizadores marcam antigas rotas de viajantes; os obstáculos possuem colisão e ficam fora do centro do combate. Não foram adicionados NPCs ou interações fictícias a esses adereços.

## Verificação
Testes de lógica cobrem a direção do ataque, aceleração/frenagem, alcance e reação ao dano. Os testes de navegador verificam atlas, sombras, arcos nas duas orientações, oscilação, poças, cenários, combate e ausência de erros. Os testes existentes de progressão, comportas e câmera permanecem como regressão.
