# Recursos nativos do Moonlighter — 0.20.0

O usuário rejeitou a alternância de perspectiva e solicitou novamente o uso do projeto do Moonlighter no nosso jogo. A instalação disponível contém o jogo compilado, não o projeto Unity original com suas cenas de autoria e fontes. Esta revisão extrai e integra recursos reais da cópia local ao código existente; não é uma importação do projeto-fonte Unity.

## Remoção do experimento

O carregamento de Entre-Véus foi retirado, assim como seu script de execução e teste específico. Cópias de histórico ficam em `art/moon-020/`, fora do Git. O botão, a tecla V e a busca de selos não existem na versão atual. Mesmo uma URL antiga com `?hibrido=1` carrega a versão fixa.

## Nova apresentação

Os recursos do conjunto foram desenhados para uma vista superior em três quartos. A câmera agora é fixa nessa perspectiva, em vez de distorcer os sprites para a projeção isométrica. As salas foram ajustadas a um formato mais horizontal, preservando as cinco conexões e os três encontros.

O cenário usa 33 recursos nativos da instalação do Moonlighter:

- Piso contínuo e moldura original das paredes, compostos por recortes sem esticar os tijolos.
- Portas de pedra, estantes de parede, livros e cadeira.
- Quatro quadros da fonte animada e oito quadros de vegetação.
- Pedras e fragmentos do atlas de obstáculos, mantendo resolução e cores originais.
- Rachaduras, papéis, musgo de parede e velas.

O baú de ferro e seus seis quadros nativos, importados anteriormente, continuam em uso. O antigo chão de lajes procedurais, os nichos desenhados e os objetos MRPI não são usados para renderizar a cena principal desta revisão.

`moon-scene.js` renderiza o estado da simulação existente. Movimento, defesa, rolamento, combate, loot, mochila e jornada continuam no código de Aurora. Personagem, inimigos, efeitos e HUD ainda são os do protótipo; não houve substituição completa do código ou de todas as artes do jogo por Moonlighter.

## Importação e origem

`tools/import-moonlighter-scene.py` lê `resources.assets` e `sharedassets3.assets` da instalação local via UnityPy. Os PNGs e o manifesto com nomes, path IDs e recortes ficam em `dist/isometrico/assets/moonlighter/environment/`. Origem: Moonlighter / Digital Sun / 11 bit studios. Não são artes autorais de Aurora.

O importador não modifica a instalação ou os saves e não recompõe o executável do Moonlighter. Não há geração de imagem nesta revisão.

## Verificações

- Rotas, portas, pontos de chegada, inimigos e conclusão das cinco salas.
- Coleta real, inventário, abertura do baú e mensagens pixeladas.
- Ausência de alternância mesmo com o parâmetro antigo e a tecla V.
- Sintaxe e 43 testes da simulação.

Capturas e relatórios em `art/moon-020/`. A verificação móvel é emulada; não houve teste em aparelho físico.
