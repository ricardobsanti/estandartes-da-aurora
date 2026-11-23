# Cripta 0.11 — corrigir a moldura e reduzir a poluição visual

O usuário apontou no print as paredes laterais e a inferior: continuavam retas e simples, enquanto o piso e os ornamentos da 0.10 estavam muito coloridos e repetitivos. Esta revisão responde a esses dois pontos, a partir de `f6a258e`.

## Referência e recursos

Foi comparado o quadro `C:\Projetos\Moonlighter-Analise\observacao\17.png` com a composição da 0.10. A referência tem um piso discreto, desgaste em grupos, volumes mais fortes no perímetro e detalhe arquitetônico localizado. Esses princípios orientam a nova construção. Foram usados os estudos já existentes; não houve nova extração nem incorporação de gráficos proprietários do jogo instalado.

Não houve nova geração de imagem nesta revisão. A geometria foi construída em Canvas 2D. Os volumes usam recortes do pacote Catacombs já incluído e creditado para acrescentar textura à pedra; arte própria existente recebe redução de saturação durante a preparação dos sprites.

## O que mudou

- `masonry.js` desenha o novo perímetro. Apaga a moldura antiga, constrói corpos contínuos de alvenaria, coroamentos lascados, faces em sombra, juntas deslocadas, fraturas localizadas e poucos apoios em forma de cunha. Não usa os painéis retangulares repetidos com losangos dourados.
- As silhuetas externas variam dentro da faixa sólida já existente. Os vãos reais das portas permanecem livres e recebem piso de passagem e escurecimento em profundidade. Sombras de contato reforçam o encontro entre parede e chão.
- O piso abandona a cobertura integral por pedras repetidas, o tapete vermelho dominante e o grande mosaico dourado. Usa tons próximos de verde-pedra, manchas de desgaste em contornos discretos, pequenos trechos de pavimento antigo em grupos e resíduos pontuais.
- Os murais passam a ocupar poucos trechos de cada sala. A maior parte da parede superior volta a usar a alvenaria do pacote existente. Saturação dos ornamentos e das peças arquitetônicas foi reduzida.
- Permanecem água, plantas, fungos, insetos, teias, pegadas, sombras e animações de combate. A cena não foi convertida para outra perspectiva.

Os blocos e apoios ficam dentro do perímetro sólido da simulação. Não foi alterada a geometria de colisão, a geração do andar, o dano, os tempos das ações ou o inventário.

## Verificação

Os 43 testes de regras e as verificações de sintaxe passaram. O teste de navegador verifica os cinco temas, renderização animada, manutenção das colisões amostradas, carga de recursos e joystick emulado em paisagem. O ciclo completo da masmorra também passou, incluindo troca de sala, combate, loot, diário/equipamento e rolamento.

Capturas ficam em `art/crypt-11/`. Não houve validação física em celular nesta revisão. Os testes confirmam funcionamento; a aprovação estética continua com o usuário.
