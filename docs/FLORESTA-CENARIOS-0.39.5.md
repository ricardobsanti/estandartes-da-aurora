# Floresta dos Ecos — cenários 0.39.5

## Composição
As 23 salas têm plantas próprias em `dist/isometrico/forest-setpieces.js`: posicionamento e espécies de árvores, marcos de cenário, material da ponte, piso e tipo de queda d’água. Cada sala recebe ao menos dois marcos, preservando o centro do combate e os acessos. Artefatos com colisão são colocados em terra firme e afastados das portas, dos interativos e dos pontos de surgimento. Os adereços novos não concedem interações ou recompensas fictícias.

- Limiar: portão com lanternas e abrigo de viajante.
- Samambaias: passagem de raízes e marco de madeira envelhecida.
- Nascente: fonte esculpida na rocha, poço e plantas luminosas.
- Carvalhos: raízes antigas e estátua do guardião.
- Círculo: santuário de pedras e pavimento ritual fragmentado.
- Primeira Chuva: torre partida, parede gótica e vitral entre raízes.
- Rio: vestígios de travessia e sentinela esculpida.
- Ponte das Raízes: travessia com raízes entrelaçadas e entrada antiga.
- Salgueiro: carroça abandonada e restos de um embarcadouro.
- Acampamento: duas tendas gastas, suprimentos e fogueira.
- Guardião: pátio de pedra e esculturas antigas.
- Copas: raiz monumental e colônia de cogumelos luminosos.
- Véu: nascente na rocha, pedra de travessia e queda longa em véu.
- Troncos Ocos: folhas envelhecidas, abrigo e madeira colonizada por fungos.
- Espinheiros: raízes fechadas e restos de uma expedição.
- Lago: poço e alvenaria antiga junto ao canal.
- Estações: altar e círculo de pedras.
- Labirinto: árvores e raízes em composição diferente, fora das saídas.
- Portão: lintel antigo e vitral quebrado.
- Coroa: arena com altar, escultura e queda em véu.
- Gruta: abrigo sob as ruínas e rochas de nascente.
- Poço do Luar: espelho raso de água e santuário luminoso.
- Relicário: torre antiga e altar entre raízes.

## Água e travessias
As animações de fonte começam na boca escura pintada na rocha e terminam na bacia. Córregos decorativos partem da posição dessa nascente e terminam na margem real da ilha. A água das comportas continua seguindo a simulação de nível e colisão existentes. As curvas dos rios variam por região, mantendo o alinhamento no centro das pontes.

Pontes de pedra têm blocos irregulares e parapeitos gastos; travessias de madeira conservam os cabos e o grão das tábuas; as de raízes ganham tramas e brotações. As três versões compartilham a extensão e a altura da área transitável. As quedas têm quatro tratamentos de fluxo: fita, véu, fios e comprimentos divididos.

## Arte e leitura
O atlas `landmarks-v5.png` contém 16 recortes originais gerados pelo `image_gen` integrado, com alpha preservado e prompt registrado em `dist/isometrico/assets/forest/PROMPT-LANDMARKS-V5.md`. Os desenhos lisos de acampamento e placa foram retirados. Camadas de sombra, brilho, tecido, água e fumaça mantêm movimento em pixels nativos. Árvores, marcos e nascentes ficam parcialmente transparentes quando encobrem atores. O vazio, a névoa, as ilhas secundárias e o tamanho da área jogável são mantidos.

## Verificação
Testes cobrem composições distintas, portas livres, marcos fora d’água, atlas RGBA, boca e bacia da nascente, origem e saída dos córregos, renderização das 23 salas e movimento reduzido. Regressões existentes cobrem combate, puzzles, câmera, controles e campanha.
