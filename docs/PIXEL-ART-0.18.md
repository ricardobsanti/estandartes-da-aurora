# Retorno à direção pixel art — 0.18

O usuário rejeitou o baú gerado da 0.17 por fugir do propósito pixel art e pediu a inspeção dos recursos locais do Moonlighter e mais detalhes no cenário.

## Baú

Foram catalogados os sprites de baús nos arquivos Unity da instalação local. A comparação incluiu madeira, ferro, ouro e variantes, com quadros de abertura. O baú de ferro foi escolhido para a cripta: ferragens claras, madeira escura e cores próximas dos objetos existentes.

O protótipo agora usa o sprite `iron chest` e cinco quadros `iron_chest_opening`. Os arquivos originais são pequenos sprites, não as imagens de interface ampliadas. O atlas de execução tem seis quadros de 40×36, conservando cores, transparência e a posição dos pés. A abertura percorre os quadros em aproximadamente 0,4 segundo.

Origem e rastreabilidade: `dist/isometrico/assets/moonlighter/`. O importador `tools/import-moonlighter-chest.py` lê a cópia local e não modifica instalação ou saves. A arte gerada rejeitada saiu de `dist/` e foi conservada em `art/iso-18/archived/`, sem referência de execução.

## Detalhes

- Nichos com relevos de pedra, prateleiras de oferendas e alvenaria escalonada nas paredes, evitando os portões.
- Trilhas de infiltração, lascas e desgaste na base das paredes.
- Inscrições escavadas, pequenas fraturas e musgo nas colunas, preparados na resolução nativa.
- Velas em grupos com chamas animadas; livros e tecidos caídos; cogumelos na cisterna; ossadas e oferendas no ossuário e santuário.
- Fragmentos e poeira localizados no chão, preservando rotas e encontros existentes.
- O véu atmosférico mantém apenas cor e transparência: a cena não é mais reduzida e ampliada com desfoque. Os pixels permanecem nítidos.

Os detalhes originais em `dressing.js` são desenhados em canvases pequenos e ficam em cache. Eles acompanham a profundidade dos atores e não criam obstáculos invisíveis.

Verificações: testes de lógica, sintaxe, percurso das cinco salas, coleta e mensagens, câmara anterior e revisão visual no navegador. Capturas em `art/iso-18/`. Celular verificado por emulação, não em aparelho físico.
