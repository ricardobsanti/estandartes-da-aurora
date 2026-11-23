# Cripta 0.10 — revestimentos e vida nas bordas

Continuação da revisão 0.9 (`31a4fcb`). O pedido desta etapa foi detalhar principalmente paredes e chão, usando o estudo do Moonlighter instalado como referência prática.

## Estudo e direção

Foram examinadas as capturas existentes `C:\Projetos\Moonlighter-Analise\observacao\17.png` e `21.png`, que mostram a primeira masmorra, vegetação nas bordas, arquitetura quebrada, áreas gastas e fragmentos de pedra distribuídos em grupos. A referência observada de movimento/combate continua em `REFERENCIA-MOONLIGHTER-OBSERVADA.md`. Não houve uma nova execução interativa nem extração adicional do jogo instalado nesta etapa: o material já coletado forneceu as referências necessárias.

Os revestimentos foram criados com Imagegen e integrados como arte própria. A primeira geração tinha granulação excessiva. Uma experiência de filtragem na carga perdeu detalhes e também foi abandonada. A versão final foi redesenhada com formas de pixels maiores, cores agrupadas e bordas claras. Nenhum gráfico, áudio ou código proprietário de Moonlighter foi incorporado ao jogo.

## Implementação

- Novo atlas `dist/masmorra/assets/aurora/crypt-surfaces-pixel.png`: pavimento irregular, mosaico solar, pavimento tomado por raízes, tapete cerimonial rasgado, nicho entalhado, ossuário em níveis, mural quebrado com raízes e parede com fonte de infiltração.
- Revestimentos próprios para os cinco temas existentes. Capela com tapete, salão/ossuário com mosaico, depósito com tecido gasto localizado e poço com mais fontes de água. Variações de orientação, manchas e bordas sobrepostas evitam o antigo quadriculado uniforme.
- Paredes com molduras, entalhes, nichos com ossos, murais e raízes; laterais recebem reforços de pedra, juntas, presilhas envelhecidas, musgo e pequenos relevos, dentro do volume sólido já existente.
- Nas bordas do chão: raízes, vegetação baixa, resíduos de cera, cacos e fragmentos de pedra/ossos decorativos. São detalhes sem bloqueio adicional.
- Água escorrendo das fontes, poças associadas e ondulações de gotejamento. Pegadas molhadas aparecem nos passos após passar pela água e desaparecem em até oito segundos; trilha limitada a 24 marcas.
- Fungos com luz pulsante e vegetação com movimento leve, intensificado quando o herói caminha próximo.
- Mariposas com poses de asas orbitam algumas tochas. Duas aranhas pequenas se movem nas teias junto aos cantos. São fauna decorativa, sem combate ou colisão.
- Camadas estáticas de parede e superfícies são preparadas em cache; apenas elementos de vida/água são redesenhados. Vegetação é ordenada por profundidade junto aos atores. A nova camada fica em `dist/masmorra/surfaces.js`.

Não foram alterados dano, tempos de combo, defesa/aparo, corrida, loot, geração do andar ou geometria de colisão. PC, celular, joystick e paisagem permanecem. A experiência continua solo, sem servidor MMO.

## Verificação e limites

`npm run test:crypt` verifica carga dos dois atlas, renderização dos cinco temas, presença de vegetação e fontes, animação por comparação de pixels, geometria amostrada idêntica antes/depois da renderização e deslocamento real por eventos de toque no joystick emulado. Capturas desta revisão estão em `art/crypt-10/`, fora do Git.

O posicionamento das capturas temáticas busca chão livre quando o centro é um poço ou outro obstáculo; são cenas de inspeção, não uma exploração manual integral do andar. O teste em celular é emulação, sem verificação física nesta revisão. A aprovação da qualidade visual cabe ao usuário.

Também passaram os 43 testes de regras, a verificação de sintaxe e `test:dungeon`, com passagem de sala, combate até limpar a sala, loot, equipamento pelo diário e rolamento.

Prompts completos e proveniência da arte: `CRIPTA-0.10-ARTE.json`. As fontes/gravações de estudo permanecem separadas do repositório distribuído.
