# 0.39.0 — Floresta dos Ecos

## História e direção
Aurora encontra uma floresta que perdeu a memória das estações. Os registros sugerem que Orven retirou os nomes das nascentes. O Cerval guarda a última lembrança da chuva. A campanha continua após Jardins de Vidro, preservando os saves existentes.

Arte original inspirada no clima das referências fornecidas: mata densa, ruínas com musgo, copas, trilhas, lanternas, pontes e cachoeiras. Não reutiliza cenários dos Jardins nem seus espinhos. As passagens seguem o mapa real; pontes são estáveis e transitáveis, sem reaproveitar a física das plataformas móveis.

## Conteúdo jogável
- 23 salas conectadas: 20 principais e três secretas. Ramificações, dois refúgios de cura e atalhos; não há duração fixa estimada.
- Regiões de mata, ruínas, rio, copas, bosque de outono e gruta.
- Lobos de Musgo: investida rápida; Javalis de Casca: preparação longa e carga pesada.
- Sapos do Ribeiro: projéteis de junco; Vespas de Âmbar: investidas aéreas.
- Tocos Vivos: sementes à distância; Louva-a-deus Orquídea: alcance e aproximação maiores.
- Miniboss Velho Guardião: muita resistência, pancada pesada e recuperação explorável.
- Cerval das Cachoeiras: Casca Ancestral, Chifres da Tempestade e Última Chuva. Reforços e erupções com aviso no chão, evitáveis por salto.
- Totens do Círculo das Sementes (Água → Folha → Raiz) e Santuário das Estações (Raiz → Folha → Água). Erro reinicia somente o puzzle. Registros dão as pistas.
- Correntes reduzem a velocidade fora das pontes; saltar evita a redução durante o trecho aéreo.
- Lança da Chuva (miniboss), Manto das Copas (chefe) e Semente de Âmbar (chance nos baús secretos), disponíveis no catálogo compartilhado do Pátio.
- Ilustrações de criaturas com pose de repouso e ataque, oscilação, sombras e efeitos de preparação. Não são ciclos completos de caminhada em oito direções.
- Assinatura da abertura alterada para **by Thizzuda!**, com a animação de GAMES.

## Validação
`npm test`: 161 testes de lógica, incluindo conectividade, entradas livres, puzzles, oito espécies, fases, aviso/dano/pulo, correntes e persistência. `npm run check`: sintaxe.

`npm run test:forest`: portal real do Pátio, renderização das 23 salas, áudio desbloqueado, puzzle, bestiário, três fases, conclusão e retorno sem erros JavaScript/rede. `npm run test:cinematic-return`: preserva os encerramentos I e II. Testes de abertura e jogabilidade Web também executados.

Dificuldade e duração ainda precisam de partidas humanas completas; os testes automatizados não demonstram equilíbrio ideal. O capítulo não recebe uma nova cutscene ilustrada de encerramento nesta etapa.

## Ideias para discutirmos depois
1. Comportas que desviam rios: a mesma sala muda de caminho e libera cavernas, pontes e recompensas.
2. Tempestades que mudam decisões: água conduz magia, vento desloca projéteis e raízes oferecem abrigo, com avisos claros.
3. Caçadas opcionais: rastros levam a variantes raras, captura de pets e recompensas, com risco maior fora da rota principal.

Essas três propostas ainda não foram implementadas.

## Arte
[Arquivos, ferramenta e especificação dos prompts](../dist/isometrico/assets/forest/ORIGEM.md).
