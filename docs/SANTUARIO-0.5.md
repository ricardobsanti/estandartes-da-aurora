# Santuário das Brasas — revisão 0.5

Esta revisão é uma cena de avaliação de arte, animação e controles. Não é ainda o servidor MMO. A direção visual usa recursos originais gerados para o projeto; os recursos dos jogos de referência não são distribuídos.

## O que está implementado

- Cenário construído com peças e objetos separados, ordenação por altura e colisão nos pés.
- Herói com 32 quadros de caminhada/ataque e 12 quadros próprios de repouso em três vistas; o lado esquerdo usa espelhamento.
- Inimigo com oito quadros, flutuação, aproximação, preparação de ataque, dano e dissolução.
- Fogo com oito quadros distintos a 12 quadros/s, brasas ascendentes, luz pulsante, raios e névoa discreta.
- Câmera inicialmente mais próxima, com base de 1,4; ajuste no menu e roda do mouse. O combate aproxima mais 8% e depois retorna à distância escolhida.
- Movimento contínuo por teclado no PC e joystick no celular, diagonais normalizadas, ação simultânea por dois dedos e cancelamento de entradas ao abrir o menu.
- Três ecos, habilidade, esquiva, poção, retorno ao santuário após derrota e ativação do cristal.
- Modo paisagem, tela cheia quando suportada e indicação para girar o aparelho.

## Validação

O ciclo da cena foi percorrido no Edge do notebook: três ecos, combate, retorno do zoom e ativação do santuário. A mediana medida entre quadros foi aproximadamente 16,7 ms no teste local, sem garantia para outros aparelhos.

O Chrome do Motorola edge 60 pro conectado foi testado em paisagem com toques remotos: joystick e ataque simultâneos, cancelamento do toque e abertura do menu. Foi corrigida a abertura do menu com outro dedo enquanto o joystick continuava pressionado. Não houve teste manual prolongado segurando o aparelho.

`npm test` cobre progressão e animações anteriores e o novo modelo de colisão e vetor analógico. `npm run test:scene` percorre o novo ciclo no navegador; `npm run test:phone` exige o Chrome Android encaminhado por ADB na porta 9223. `tools/record-santuario.cjs` grava a cena com entradas reais pelo Playwright.

## Recursos e prompts

As imagens finais estão em `dist/santuario/assets/`: dezesseis peças, `warden.png`, `idle.png`, `echo.png` e `fire.png`. Foram geradas com a ferramenta integrada Imagegen, normalizadas em células e mantêm transparência. Os prompts completos estão em `docs/SANTUARIO-PROMPTS.json`. O vídeo em `dist/santuario/preview.webm` registra o funcionamento da cena.

## Limites

Esta etapa não implementa contas, rede, comércio, classes completas, persistência online ou o conjunto integral de sistemas do GUIDUS ONE/Moonlighter. O herói e o mapa desta cena não são o catálogo final. Os sprites têm três vistas e espelhamento para quatro orientações, apesar do deslocamento contínuo em oito sentidos. A progressão desta cena não é salva; os saves da revisão anterior permanecem no navegador e a versão anterior fica preservada em `revisao-04.html`.

A análise técnica do Moonlighter foi salva separadamente em `C:\Projetos\Moonlighter-Analise`. Leu objetos serializados e clipes de interface/combate; seus menus ainda não foram percorridos visualmente nesta sessão. A inicialização do jogo pelo executável e pelo Steam não permaneceu ativa no ambiente de execução.
