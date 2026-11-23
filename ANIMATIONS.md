# Animações — revisão 0.3

## Revisão de arte 2D

O renderizador continua em canvas 2D. O arqueiro usa novas folhas de oito quadros por direção para caminhada e disparo, geradas a partir de guias de poses LPC e da ilustração do personagem criada para o projeto. `tools/prepare-review-art.py` remove resíduos da máscara, normaliza o ponto dos pés e converte as folhas para uma escala de pixels consistente. Os arquivos finais estão em `dist/assets/review/`; por utilizarem o guia de poses LPC, mantêm os créditos e a licença CC-BY-SA 3.0 da base. As demais cinco classes ainda usam as composições LPC da versão anterior. Esta é uma referência de arte em avaliação, não uma aprovação da direção visual completa.

As duas imagens de origem estão no material de trabalho local `art/archer-walk-v03-source.png` e `art/archer-shoot-v03-source.png`. O protótipo de 3D foi rejeitado e arquivado fora dos arquivos publicados. O cenário continua a arte 2D original, com camadas de movimento e efeitos adicionados por `environment.js`.

As poses estáticas da versão anterior foram substituídas por quadros desenhados. Não se usa a inclinação de uma ilustração como ciclo de caminhada.

## Personagens

Fonte: [Universal LPC Spritesheet](https://github.com/makrohn/Universal-LPC-spritesheet), commit `29c1d69d0608e53decf1b4378f93c6d2b0d9443f`. Células de 64 × 64 numa folha de 832 × 1344. Direções: norte, oeste, sul e leste. Caminhada com oito quadros além do repouso; golpe com seis; arco com 13; conjuração com sete. Armas grandes usam células de 192 × 192 centradas sobre o corpo.

`node tools/download-animation-assets.cjs` baixa as camadas originais e a autoria. `python tools/compose-heroes.py`, com Pillow, compõe as seis classes. Somente as roupas são recoloridas: mago índigo, acólito marfim, ladino roxo e arqueiro verde. O desenho dos quadros é preservado. Camadas originais, manifesto, autoria integral, modificações e CC-BY-SA 3.0 estão em `dist/assets/lpc/`. As composições e recolorações mantêm essa licença.

## Javalis

[LPC Wild Boar](https://opengameart.org/content/lpc-wild-boar), de Benjamin K. Smith (BenCreating), Daniel Eddeland (daneeklu) e Lanea Zimmerman (Sharm), encomendado por Castelonia. CC-BY-SA 3.0. Quatro orientações, quatro quadros de caminhada, seis de ataque e quatro de morte.

`python tools/prepare-boar.py` usa o ZIP original em `art/wild-boar.zip`, compõe as camadas de armadura do chefe e cria variantes de paleta. O endereço do ZIP está em `dist/assets/wild-boar/provenance.json`; autoria e camadas originais estão incluídas. As adaptações mantêm CC-BY-SA 3.0.

## Controle de movimento e combate

- A animação de caminhada acompanha a distância percorrida. Soltar a tecla interrompe o deslocamento e os passos.
- WASD funciona imediatamente e cancela o destino por clique ou a preparação de um ataque.
- Diagonais têm a mesma velocidade dos eixos; a câmera acompanha com amortecimento curto.
- Caminhos por clique removem pontos intermediários quando o segmento livre permite seguir direto.
- Selecionar uma criatura inicia aproximação até o alcance da arma e acompanha o alvo em movimento.
- Arco, golpe e magia têm preparação e liberação em momentos próprios. O dano ou projétil não nasce no clique.
- Monstros perambulam, perseguem, sinalizam o ataque e se separam para evitar empilhamento. O golpe pode ser evitado saindo do alcance.
- Interface e minimapa atualizam dez vezes por segundo; o mundo e os personagens renderizam a cada quadro.

## Validação

`tests/movement.cjs` compara pixels efetivos dos oito quadros distintos de caminhada de cada classe e de quatro ou cinco poses na amostra de ataque. Também testa deslocamento real em quatro direções, parada sem deriva e diagonais normalizadas. A demonstração `art/motion-proof.gif` é renderizada com os mesmos recursos e código do jogo. `tests/browser.cjs` percorre a missão, combate, recompensa, equipamento, ascensão e recarregamento.

A segunda gravação fornecida pelo usuário, de 24,17 segundos, foi examinada em quadros gerais e em sequência de 100 ms para orientar postura e ritmo. Os sprites não foram extraídos de ARCMMO nem de Ragnarok. O projeto continua solo nesta etapa; a troca das animações não implementa o servidor MMO.
