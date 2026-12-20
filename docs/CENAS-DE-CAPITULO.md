# Cenas de fim de capítulo

As cenas tocam na **primeira** vez que Aurora conclui um capítulo, logo antes de voltar ao Pátio. O código está em `dist/kalandra/chapter-cine.js` e é chamado por `goHome` em `dist/isometrico/room-scene.js`.

## Como as cenas funcionam

Cada cena tem seis planos:

1. Quatro **quadros ilustrados**, no mesmo formato de quadrinho animado da intro.
2. Um **diálogo da Iara**.
3. Um **cartão de título**.

Os quatro quadros vêm de uma folha de arte:

- **Com a folha** (`dist/kalandra/assets/capitulo-<id>.png`): os quatro primeiros planos usam a ilustração, com zoom, foco, balões e onomatopeias, como `intro.js` faz com `prologo.png`.
- **Sem a folha**: o jogo usa uma reserva desenhada por código em pixel art de baixa resolução. Ela funciona, mas não tem o acabamento da intro.

> **Pendente:** as duas folhas ainda não existem, então hoje o jogo usa a reserva procedural. O pedido completo para a IA que vai desenhá-las está em [PEDIDO-IA-CENAS-DE-CAPITULO.md](PEDIDO-IA-CENAS-DE-CAPITULO.md).

## Formato da folha

O formato é o mesmo de `prologo.png`:

| Item | Valor |
|---|---|
| Arquivo | PNG de 1536×1024 |
| Quadros | 4, cada um de 768×512, sem bordas |
| Ordem | superior esquerdo → superior direito → inferior esquerdo → inferior direito |
| Estilo | pixel art de alta resolução, igual ao prólogo |

Use `prologo.png` como **referência de estilo e de personagem**. Aurora deve ser a mesma do prólogo:

- cabelo ruivo ondulado e sardas;
- camiseta verde-azulada larga;
- calça de moletom escura e meias brancas.

As posições abaixo (x,y de 0 a 1) são onde o código ancora balões e efeitos. Manter a composição evita retoques no código.

## `capitulo-archive.png`: Arquivo das Marés (Capítulo I)

### Quadro 1: o Vigia se desfaz
- **Cena:** o Vigia do Selo se desfaz em partículas de luz teal no centro do salão do Arquivo. O Vigia é um golem de pedra azul-esverdeada, com coroa dourada e gema teal no peito.
- **Cenário:** colunas, estandartes teal e água rasa no piso.
- **Aurora:** à esquerda, protege os olhos com o braço.
- **Ancoragem:** o brilho fica no centro, perto de (0,5, 0,4).

### Quadro 2: os sinos e a maré
- **Cena:** três grandes sinos de bronze balançam no alto do Arquivo. Abaixo, a maré recua pelas escadarias e revela lajotas antigas.
- **Câmera:** a imagem deve funcionar com uma panorâmica de cima (sinos) para baixo (água).

### Quadro 3: a visão do quarto
- **Cena:** Aurora, à esquerda e de perfil, olha um espelho d'água vertical e luminoso à direita, perto de (0,68, 0,45).
- **Na visão:** o **quarto dela na Terra**, o mesmo do prólogo, com escrivaninha, luminária, cama azul e janela com a cidade.
- **Ancoragem:** o rosto de Aurora fica perto de (0,28, 0,38); o balão sai daí.

### Quadro 4: a visão racha
- **Cena:** close no espelho d'água rachando como vidro, com o rosto surpreso de Aurora refletido em vários fragmentos.
- **Efeito:** cacos brilhantes no ar.
- **Ancoragem:** o centro da imagem recebe o "KRAC!".

## `capitulo-glasshouse.png`: Jardins de Vidro (Capítulo II)

### Quadro 1: o Regente se desfaz
- **Cena:** o Regente das Raízes se desfaz em pétalas rosadas e sementes luminosas verdes, no centro de uma estufa de vidro com arcos de ferro verde. O Regente é uma criatura vegetal grande, coroada de espinhos.
- **Detalhes:** as raízes recuam pelo chão.
- **Aurora:** pequena, à esquerda.

### Quadro 2: a cidade no vidro
- **Cena:** Aurora de costas, no centro-baixo perto de (0,5, 0,7), diante de um enorme painel de vidro da estufa.
- **No vidro:** o reflexo de uma cidade moderna à noite e a fachada da **escola** dela (prédio largo, relógio, bandeira), com janelas acesas.
- **Ancoragem:** deixe espaço no canto superior direito para o balão.

### Quadro 3: Orven aparece
- **Cena:** no mesmo vidro, as luzes da cidade se apagam e surge **Orven, o Regente Vazio**:
  - figura alta encapuzada, de manto rasgado;
  - coroa dourada **oca**;
  - olhos brancos brilhantes;
  - uma mão de dedos longos espalmada no vidro.
- **Ancoragem:** a cabeça de Orven fica perto de (0,5, 0,3); o balão escuro sai daí.
- **Clima:** frio e violeta.

### Quadro 4: o vidro explode
- **Cena:** o vidro explode em estilhaços, em close. Aurora protege o rosto com o braço, com cacos brilhando em volta.
- **Ancoragem:** o centro recebe o "KRAC!".

## Como testar

Salve a folha em `dist/kalandra/assets/`. O jogo passa a usá-la sozinho: `AuroraChapterCine.sheet` fica `true` depois que a folha carrega.

Para ver a cena sem precisar concluir o capítulo, abra `isometrico/sala.html` e rode no console:

```js
AuroraChapterCine.play('archive')
```

Use `'glasshouse'` para os Jardins.
