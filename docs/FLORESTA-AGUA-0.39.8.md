# Floresta dos Ecos — água e travessias 0.39.8

## Água
O módulo `dist/isometrico/forest-water.js` amostra a mesma curva e largura usadas pela geometria do rio e pelo nível das comportas. Filetes se deslocam a favor da corrente, a espuma acompanha as margens e pedras pequenas formam esteiras e respingos. Essas pedras são detalhes rasos, sem novos obstáculos de colisão. A ponte é desenhada depois da água, mantendo a corrente visivelmente abaixo do tablado.

A cachoeira usa os pontos reais do vertedouro na borda da ilha. A espuma começa na quina projetada; os filetes aceleram na descida e os respingos partem dos mesmos pontos. Névoa e gotas têm opacidade baixa e dimensão nativa. Movimento reduzido congela a animação adicional.

## Composição e passagens
A ponte decorativa de madeira foi retirada dos marcos de cenário. Na Curva do Rio Cantante, a travessia real agora usa madeira, cordas, tábuas gastas e apoios nas margens. A estátua isolada foi removida dessa sala; sinalização e restos de transporte explicam a passagem. A outra ponte decorativa, na Travessia do Salgueiro, também foi substituída por sinalização.

As saídas dianteiras receberam entradas completas e piso de aproximação, na posição dos gatilhos de passagem e dos pilares. A transparência de oclusão usa a altura e a largura do arco, preservando a visão dos atores ao atravessá-lo. A estrutura permanece ordenada por profundidade; o centro das entradas continua livre e os puzzles de nível de água mantêm seus bloqueios.

## Som
A correnteza usa três fontes de ruído filtrado: fluxo grave/médio, espuma aguda e queda grave. O volume muda suavemente com a proximidade da margem/queda e com o nível da água. As fontes são reutilizadas e desligadas ao sair da página. O sistema usa o barramento de ambiente existente, respeitando a configuração global de som. Nenhum arquivo de áudio externo foi acrescentado.

## Verificação
Testes cobrem a ponte funcional de madeira, a ausência de pontes decorativas, a remoção da estátua, alinhamento da amostragem com as margens e intensidade do áudio em níveis alto/baixo. O navegador verifica animação, movimento reduzido, passagens e sinal de áudio no barramento de ambiente por RMS. A navegação, a cura e as comportas continuam cobertas pela suíte existente.

A miniatura do caderno foi atualizada com uma renderização real em `forest-postcard-v8.png`.
