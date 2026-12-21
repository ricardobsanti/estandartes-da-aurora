# Floresta dos Ecos — 0.39.10

## Travessias

As pontes de madeira e raízes usam uma mola amortecida: Aurora e monstros terrestres fazem o centro ceder suavemente, enquanto as extremidades permanecem presas às margens. O movimento usa alturas inteiras, compartilhadas pelas tábuas, cordas, postes e pés dos personagens; não altera a posição horizontal ou distorce os sprites. Voadores não carregam a ponte. Pontes de pedra permanecem rígidas; movimento reduzido desativa a oscilação.

Rangidos sintetizados respondem à entrada e aos passos, com intervalo mínimo para evitar sobreposição excessiva. Não foram adicionadas gravações externas.

## Revisão das 23 salas

Torres, estátuas, altares, fragmentos de parede e janelas acompanham a parede mais próxima. Os elementos na parede oeste são espelhados para olhar para o interior; suas bases acompanham o plano da alvenaria. A seleção das posições preserva entradas, áreas de combate e rios fundos. Lanternas da parede procuram trechos livres de monumentos. Abrigos e carroças também orientam suas aberturas para a área central.

## Seleção de expedição

O Capítulo III usa a mesma vinheta nativa de 128×58 pixels e o mesmo pipeline dos capítulos I e II, com paleta, textura e animação a 12 quadros por segundo. A composição reúne árvore, ruína, rio e ponte; água, folhas, iluminação e vaga-lumes animam a miniatura. As capturas antigas ficam apenas como histórico.

## Validação

Testes cobrem cargas leves/pesadas, apoios, altura dos atores, amortecimento, intervalo dos sons, orientação dos monumentos e rotas das 23 salas. Verificações no navegador incluem renderização das composições, ausência de erros e animação das três miniaturas.
