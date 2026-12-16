# Arquivo das Marés — sala de avaliação isométrica 0.25

Etapa autorizada: construir primeiro uma sala bem acabada, avaliando arquitetura, objetos, iluminação, colisões e gameplay juntos. A entrada é `/isometrico/sala.html`. A expedição de cinco salas da 0.24 continua disponível em `/isometrico/`; ela ainda não foi convertida para esta composição. Não foi reintroduzida uma alternância de câmera.

## Uma escala e uma projeção

O modelo usa uma célula de 24 unidades de mundo que projeta um losango de 32×16 pixels. Pedras e pilares MRPI são desenhados em tamanho nativo, com pivôs de base explícitos. As cores são harmonizadas uma vez ao carregar, preservando os arquivos originais e seus termos.

Paredes, contrafortes, nichos, fundação, sarcófago, móveis, fonte e baú são construídos no código em coordenadas do mesmo mundo. A tampa do baú tem segmentos curvos e dobradiça; sua abertura não reutiliza uma imagem frontal. O livro repousa sobre o tampo projetado da mesa e abre um registro próprio do arquivo.

O recanto do livro tem quatro degraus de um pixel de altura. Piso, pés, objetos e efeitos consultam a mesma função de elevação. O piso externo tem lajes rachadas, peças fragmentadas sobre argamassa, pequenos resíduos, raízes e vegetação. Nenhum buraco foi introduzido.

## Iluminação e leitura

Duas chamas quentes e a fonte fria definem as luzes. Os objetos têm sombras de contato e sombras lançadas para o lado oposto de cada luz. Cada camada de luz perde a área ocluída pelos objetos; a outra luz pode preencher essa região. O comprimento das sombras é limitado para manter o combate legível: é uma aproximação artística de luz pontual, não um renderer físico completo.

A névoa se move sobre o piso, com menor intensidade perto do herói. Plantas, água, brasas e partículas recebem animação discreta. Pilares que cobrem o personagem ficam translúcidos. O piso e os sprites não recebem filtro de blur; os efeitos de zoom borrado e aberração de cor do módulo compartilhado ficam desativados nesta sala.

## Colisão e interação

O motor aceita bases retangulares opcionais em coordenadas de mundo. Pilares e móveis desta sala usam as dimensões do desenho, inclusive o baú de recompensa criado após o combate. Corpos circulares usam a métrica de mundo sem a compressão vertical da apresentação anterior. As salas antigas mantêm a regra anterior por padrão.

O movimento e a direção de ataque são convertidos da tela para o mundo. O alcance visual do Giro da Brasa, Sopro Boreal e Alvorada é projetado no plano isométrico; dano e linha de visão continuam na simulação. Livro: F ou Ler registro no toque. O catálogo de registros desta jornada é independente do catálogo da expedição.

**Iniciar combate** cria três guardiões em posições livres, longe do herói. Após limpar a sala é possível explorar o loot ou repetir o encontro. **Recomeçar sala** inicia uma nova sessão. O estado não é um save permanente.

## Arquivos

- `room-model.js`: layout, projeção, elevação, bases, sombras e início do encontro.
- `room-art.js`: arquitetura e móveis próprios, carregamento das 13 imagens MRPI, piso e vegetação.
- `room-scene.js`: câmera fixa, ordenação de profundidade, luz, atmosfera, efeitos e interface da sala.
- `sala.html` / `room-study.css`: entrada e controles desta avaliação.

## Verificação

- 64 testes de simulação: incluem projeção/inversa, escala 32×16, direção de tela, rotas até os pontos de interesse, bases, bloqueio de golpes, sombra, degraus, spawns, catálogo e baú de recompensa.
- `test:iso-room`: movimento real por teclado, bloqueio no pilar, livro/diário, abertura do baú com J, habilidades Q/R, encontro limpo, luz produzindo diferença no framebuffer, ausência de blur e proporção dos pixels.
- Toque emulado em 915×412: joystick via eventos de toque do navegador e leitura do livro.
- Sintaxe dos módulos e regressões da expedição anterior e dos registros aprovadas.
- Capturas e relatório em `art/iso-025/` (ignorado pelo Git).

O teste móvel desta etapa é por emulação no Edge. Não houve teste físico desta sala no celular. A revisão visual foi feita nas capturas de exploração, baú aberto, habilidades, diário e celular; a avaliação estética do usuário permanece a razão para entregar esta sala antes de remodelar as demais.
