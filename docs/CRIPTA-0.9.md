# Cripta 0.9 — arquitetura, atmosfera e efeitos

23/11/2026. Continuação a partir de `2612381`, preservando o combate e a geração de salas da revisão 0.8.2.

## Referência efetivamente usada

Foram consultados `docs/REFERENCIA-MOONLIGHTER-OBSERVADA.md`, a análise local em `C:\Projetos\Moonlighter-Analise`, o quadro `observacao/03.png`, o quadro de masmorra `observacao/fight1/0000.png` e a sequência `observacao/fight2-sheet.png`. Os materiais mostram áreas de piso mais tranquilas, contraste entre atores/objetos e fundo e feedback de combate concentrado em fases curtas. A revisão aplica esses princípios com código e arte próprios; não incorpora gráficos, áudio ou código extraídos de Moonlighter.

A observação interativa de Moonlighter e os tempos registrados pela IA anterior permanecem documentados na referência observada. Nesta revisão foram examinadas as capturas existentes; não foi feita uma nova sessão de gameplay do jogo instalado.

## Mudanças entregues

- Piso de lajes maiores com juntas gastas, fissuras pontuais, musgo e manchas localizadas. Corredor entalhado na capela e pavimento cerimonial nas demais salas.
- Paleta de pedra fria e luz quente, com menos textura marrom repetitiva. As paredes e outros objetos do pacote Catacombs continuam no projeto com os créditos existentes.
- Atlas original com oito peças. Integração de colunas intactas/quebradas, altar de cristal, sarcófago fechado, relevo de parede e grade. Braseiro e entulho estão preparados no atlas, mas ainda não são utilizados nas composições.
- Recortes de sprites normalizados uma vez na inicialização para a resolução lógica do jogo, com transparência real e ampliação sem interpolação.
- Poças rasas decorativas com reflexos das fontes de fogo próximas, gotas e ondulações quando o herói caminha sobre elas. Não acrescentam bloqueio nem alteram a velocidade do personagem.
- Feixes de luz lentos e partículas visíveis junto à iluminação, brilho do altar e luz quente refletida no piso. Redução da névoa, poeira e folhas que antes cobriam uniformemente a sala.
- Impactos em estrela e detritos; poeira de rolamento e dissipação de inimigos em aglomerados de pixels.
- Mantidos joystick, PC, paisagem, combo, esquiva, defesa/aparo, corrida, loot e diário sem pausa da revisão anterior.

`dist/masmorra/atmosphere.js` implementa a nova camada de desenho. `cripta.js`, `render.js` e `main.js` fazem sua integração. A arte final está em `dist/masmorra/assets/aurora/crypt-atlas.png`. Prompts e proveniência: `docs/CRIPTA-0.9-ARTE.json`.

## Verificação

- `npm test`: 43 testes de regras passaram.
- `npm run check`: sintaxe, incluindo o novo módulo.
- `npm run test:crypt`: cinco temas renderizados; oito sprites com conteúdo e bordas transparentes; comparação de pixels em instantes distintos; amostragem de colisões idêntica antes/depois do desenho; joystick por eventos de toque no Chrome/Edge emulado em paisagem; nenhum erro de página ou recurso HTTP registrado.
- `npm run test:dungeon`: ciclo de entrada, passagem de sala, combate, diário/equipamento e rolamento.

Capturas e resultados locais ficam em `art/crypt-09/` e são ignorados no Git. O teste de toque desta revisão é emulação; não houve teste em celular físico. As capturas dos cinco temas posicionam a cena para inspeção, sem constituir prova de exploração manual integral do andar. A aprovação artística continua com o usuário.

## Executar

`npm run dev`, depois abrir `http://127.0.0.1:4173/masmorra/`. O Santuário anterior segue em `/santuario/` e o experimento isométrico em `/isometrico/`. Esta revisão trabalha a cripta 2D; não reconstrói o protótipo isométrico nem adiciona servidor MMO.
