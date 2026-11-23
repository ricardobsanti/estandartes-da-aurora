# Estandartes da Aurora

RPG indie de fantasia em pixel art para navegador, com suporte a PC e celular em paisagem. Versão atual: **0.6.0**.

O Santuário das Brasas é um protótipo **solo** de movimentação, combate, colisões, câmera, animações e inventário. O servidor MMO e o progresso compartilhado ainda não estão implementados.

## Direção obrigatória

**Moonlighter, instalado no notebook de desenvolvimento, é a referência prática principal para mecânicas, movimentação, animações, combate, esquiva e menus. Uma semelhança apenas visual não satisfaz o requisito.** Os comportamentos e tempos de ação devem ser estudados e reimplementados com recursos próprios, adaptando-os ao MMO. Esse requisito ainda não está concluído.

GUIDUS ONE é referência complementar de ação e pixel art; ARCMMO e Ragnarok orientam os sistemas sociais, classes e progressão. Manter teclado/mouse no PC e joystick virtual no celular, ambos em paisagem.

## Executar

Requer Node.js e npm. Na raiz do repositório:

```sh
npm ci
npm run dev
```

Abrir http://127.0.0.1:4173/santuario/ . Não há dependências de produção nem etapa de compilação obrigatória: `dist/` contém o jogo estático.

## Controles

WASD/setas movem; mouse mira; Espaço ataca; 1 usa Clarão; 2/Shift esquiva; 3 usa poção; E interage. B/I abre mochila, C personagem, J jornada e Esc fecha o diário. No celular, usar joystick e botões de ação.

## Verificação

```sh
npm test
npm run check
```

Com o servidor local aberto e Microsoft Edge instalado:

```sh
npm run test:scene
npm run test:journal
npm run test:rendering
```

`test:phone` exige Android conectado, depuração autorizada e encaminhamento Chrome/CDP na porta 9223. O teste físico registrado da revisão 0.5 não substitui a validação do novo diário 0.6 no aparelho.

## Organização e documentação

- `dist/santuario/`: cena atual, arte e diário. Mochila/progresso desta cena duram apenas a sessão.
- `dist/revisao-04.html`: protótipo anterior, com classes, missão e salvamento local; ainda não foi inteiramente integrado à cena atual.
- [GDD](GDD.md): universo, classes e requisitos, incluindo a prioridade de Moonlighter.
- [Relatório completo](RELATORIO-COMPLETO-2026-11-23.md): histórico, ferramentas, referências, testes e pendências.
- [Revisão 0.6](docs/REVISAO-0.6.md): menus e novas animações.
- [Correção 0.5.1](docs/CORRECAO-0.5.1.md): continuidade de renderização.
- [Santuário 0.5](docs/SANTUARIO-0.5.md): direção da cena e controles.
- `tests/` e `tools/`: testes e ferramentas de desenvolvimento.

## Arte e referências

A cena atual utiliza arte gerada/preparada para o projeto. Recursos LPC/Wild Boar das revisões anteriores mantêm créditos e licenças junto aos arquivos. Fontes incluem licenças OFL. Consultar `dist/credits.html`, `dist/santuario/credits.html` e os arquivos de atribuição dos recursos.

APKs, arquivos extraídos e referências privadas de Moonlighter/GUIDUS ONE não compõem este repositório. Os estudos locais separados não são necessários para executar o protótipo.
