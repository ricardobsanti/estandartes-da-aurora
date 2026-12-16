# Retorno ao visual anterior e livros funcionais — 0.24

## Direção adotada

A roupagem da 0.23 foi rejeitada. A execução voltou à apresentação da 0.22: mesmo piso contínuo, paredes, vista fixa, enquadramento de 352 px lógicos e baú já aprovado. `vespera-scene.js` e os recursos do Otherworld Legends não são carregados. O estudo permanece disponível como referência histórica.

O usuário apontou enfeites muito reconhecíveis do Moonlighter e preferiu versões semelhantes com identidade própria. `moon-details.js` desenha 14 peças originais em canvas lógico: raízes/musgo, estantes, rachaduras, papéis, barril, cadeira e mesa com livro aberto. Esses desenhos substituem os recursos correspondentes antes de qualquer carregamento das imagens originais. Não há reamostragem ou blur. Piso, paredes e outros recursos genéricos da base anterior permanecem.

## Salas mais completas

- Luz quente nas fogueiras e lanternas, com pulsação leve e brasas.
- Brilho frio junto às fontes e pequenas partículas no ambiente.
- Névoa móvel e textura contínua preservadas; movimento decorativo reduzido quando a preferência de redução de movimento está ativa.
- Estantes e rachaduras com variações, resíduos de madeira junto aos suprimentos, cadeiras com colisão junto aos livros quando há espaço livre.
- Suprimentos quebráveis usam barris próprios e deixam fragmentos de madeira.
- A bica tem animação distinta da fonte. Continuam cinco pequenas poças, longe dos móveis, sem buracos.

## Função do livro

Antes desta revisão o livro era decorativo. Agora, aproximar-se até 42 px de um livro mostra **F · Ler registro**. No celular surge o botão **Ler registro**. No controle, clicar o analógico esquerdo também interage.

Três registros estão distribuídos entre o pórtico e o santuário. A leitura abre a aba Registros do diário e mantém o texto disponível nessa expedição, inclusive depois de mudar de sala. São memórias e dicas para a jornada; não dão moedas, itens ou atributos. Releituras não duplicam a descoberta. É preciso estar em estado livre ou guarda e com as passagens abertas para ler, evitando abrir o texto no meio de um encontro.

Os registros não persistem após reiniciar/recarregar a expedição, assim como o restante do progresso desse protótipo. Essa revisão não introduz um sistema de save permanente.

## Verificação

- 55 testes de simulação aprovados, incluindo descoberta, releitura, distância, bloqueio durante combate e retenção entre salas.
- `test:records`: F, leitura por toque, diário, releitura e ausência de requisições para os enfeites originais apontados.
- `test:moon-scene`: câmera fixa, quatro URLs, névoa, ausência de alternância e travessia dos antigos buracos.
- `test:iso-adventure`: rotas nas cinco salas, três encontros, portal e joystick.
- `test:details`: baú, coleta, inventário, fonte Pixelify, poças pequenas e móveis secos.
- `test:skills`: Giro, Sopro, Alvorada e controles por toque.
- `test:design`: cinco salas, nenhum recurso Otherworld carregado, sem blur e pixels proporcionais no celular emulado.

Capturas em `art/moon-024/`, incluindo o livro e o diário em `records/`. Teste móvel desta etapa realizado por emulação no Edge.
