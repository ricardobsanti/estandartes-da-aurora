# Objetos dos três capítulos — 0.40.3

## Totens

Os antigos postes com marcas pequenas foram substituídos por pedras entalhadas, com cabeça arqueada, degraus, lascas e musgo. Cada símbolo usa uma silhueta própria em 13×13 pixels: gota azul, folha verde e raiz ramificada dourada. A base mantém a colisão existente.

Cada ativação registra o instante da ação e acompanha o evento sonoro já usado pelo puzzle. Água produz gotículas e ondulações; Folha mostra brotos; Raiz espalha ramificações pelo chão. O símbolo permanece aceso depois do acerto. Uma tentativa errada apaga o progresso e produz uma resposta breve em tom avermelhado. As duas salas com totens recebem o mesmo tratamento. A ordem dos puzzles não foi alterada.

## Objetos desde o primeiro capítulo

Uma camada compartilhada de acabamento acompanha as famílias de objetos dos 40 cenários:

- Pedra: desgaste, lascas e inscrições nas colunas, sarcófagos, obeliscos e passagens.
- Madeira e cerâmica: veios, juntas, rebites, bordas e pequenas rachaduras.
- Baús: reflexos discretos no metal, indicação de proximidade e partículas breves ao abrir; a fechadura e a geometria aprovadas são preservadas.
- Registros: pequenos movimentos no canto da página e indicação discreta de proximidade.
- Fontes: marca visual de disponibilidade e resposta ao uso; água e bacias existentes permanecem alinhadas.
- Braseiros: carvão legível quando apagados e resposta ao acender, aproveitando as chamas existentes.
- Vegetação e ilustrações da Floresta: reflexos pontuais presos aos pixels pintados do atlas, acompanhando os quadros e os espelhamentos.
- Comportas e arcos: detalhes no metal, na pedra e no musgo, alinhados às faces.
- Armadilhas e flores de pólen: cantos gravados e sinais de estado com cores próprias de aviso e ativação.
- Placas de salto e plataformas: inscrições e detalhes nas quinas, acompanhando suas alturas reais.

A camada visual não muda posições, colisões, sorteios ou recompensas. Não redimensiona ou deforma os sprites. Os efeitos transitórios param com a opção de movimento reduzido; os símbolos e estados continuam visíveis. Não foram adicionados assets externos.

## Verificação

O navegador visita as 40 salas, confere os 23 tipos de objetos presentes e testa o puzzle com F, incluindo erro, acertos e movimento reduzido. Os testes verificam as três silhuetas, pixels inteiros, sincronização dos eventos e preservação da geometria. Uma folha de comparação dos totens é gerada como artefato de revisão, fora do jogo.
