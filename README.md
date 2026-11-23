# Estandartes da Aurora — Santuário das Brasas

A revisão 0.5 apresenta uma cena original de pixel art para avaliar visual, animações, câmera e controles em PC e celular, ambos em paisagem. Celular usa joystick e botões; PC usa teclado e mouse. Ainda é uma exploração solo, anterior à implementação do servidor MMO.

Leia [as mudan?as de menus, movimento e anima??o](docs/REVISAO-0.6.md) e [a etapa anterior](docs/SANTUARIO-0.5.md). Os [prompts de arte](docs/SANTUARIO-PROMPTS.json) documentam os recursos originais. A direção de referência agora reúne GUIDUS ONE e Moonlighter.

## Executar e verificar

`npm run dev` serve o jogo em `http://127.0.0.1:4173`. O projeto é estático, sem dependências de produção ou etapa de build. `npm install` instala as ferramentas de desenvolvimento.

- `npm test`: regras e modelos de movimento, colisão e animação.
- `npm run check`: sintaxe dos arquivos de runtime.
- `npm run test:scene`: ciclo completo da cena nova no Edge instalado, com o servidor aberto.
- `npm run test:phone`: teste no Chrome Android real, com ADB encaminhando a porta 9223.

## Controles

WASD/setas movem. Mouse mira. Espaço ataca; 1 usa Clarão; 2/Shift esquiva; 3 usa poção; E interage. B/I abre a mochila; C, o personagem; J, a jornada. No celular, mantenha um dedo no joystick e use os botões com o outro. O menu oferece ajuste de aproximação e redução dos movimentos da câmera.

## Arquivos

`dist/santuario/` contém a cena atual. `dist/revisao-04.html` preserva a versão anterior com classes, missão e saves locais. O [GDD](GDD.md) registra o universo e a proposta de longo prazo. A implementação multiplayer e a expansão de conteúdo aguardam a avaliação visual da nova direção.
