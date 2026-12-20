# Pedido: ilustrações das cenas de fim de capítulo, em quadrinho de pixel art

Projeto: **Estandartes da Aurora**, um RPG de ação em pixel art que roda no navegador.

Repositório: https://github.com/ricardobsanti/estandartes-da-aurora. Pasta local: `C:\Projetos\Estandartes-da-Aurora`.

Você já fez para este jogo:
- o prólogo em quadrinho, `dist/kalandra/assets/prologo.png`;
- a capa animada da tela de título, `dist/kalandra/capa-animada.js` e `dist/kalandra/assets/capa/`.

Este pedido segue o **mesmo formato do prólogo**.

---

## 1. O que entregar

São **duas folhas de arte em PNG**:

| Arquivo | Capítulo | Onde salvar |
|---|---|---|
| `capitulo-archive.png` | Capítulo I: Arquivo das Marés | `dist/kalandra/assets/` |
| `capitulo-glasshouse.png` | Capítulo II: Jardins de Vidro | `dist/kalandra/assets/` |

Cada folha precisa ter:
- **1536×1024 px**, exatamente;
- **4 quadros de 768×512**, encostados, sem calha, borda ou moldura;
- esta ordem dos quadros:

```
┌──────────┬──────────┐
│ Quadro 1 │ Quadro 2 │   y 0–511
├──────────┼──────────┤
│ Quadro 3 │ Quadro 4 │   y 512–1023
└──────────┴──────────┘
  x 0–767    x 768–1535
```

**Você não precisa escrever código.** O jogo já tem o tocador destas cenas, `dist/kalandra/chapter-cine.js`.
- Quando a folha existe, ele a anima sozinho: câmera com zoom, panorâmica e tremor, faixas de cinema, legendas, balões de fala, onomatopeias ("DONG!", "KRAC!"), partículas, brilhos e sons.
- Quando a folha não existe, ele usa uma reserva desenhada por código, que o dono do jogo achou fraca. É isso que estas folhas substituem.
- **Atualização 0.38.10:** depois dos 4 quadros, a conversa com Iara e o fechamento também usam ilustrações, na folha `capitulos-epilogos.png`. O tocador mantém seis planos ilustrados por capítulo. Os sprites de reserva não devem substituir esses epílogos. Ver `CENAS-DE-CAPITULO-EPILOGOS.md`.

## 2. Regras de arte (obrigatórias)

1. **Mesmo estilo de `prologo.png`:**
   - pixel art de alta resolução, com pixels visíveis e nítidos;
   - pontilhado (dithering) nas transições de cor;
   - contornos **finos**, sem bordas pretas grossas;
   - luz noturna azulada, com destaques em verde-água (teal).
2. **Não pode ter cara de vetor**, nem degradês lisos e suaves, nem desfoque, pintura digital ou 3D. Se a ferramenta gerar em outra resolução, amplie ou reduza com *nearest neighbor*. Nunca suavize.
3. **Nenhum texto na imagem:** nada de balões, letras, onomatopeias, legendas, assinatura ou marca d'água. O jogo desenha tudo isso por cima.
4. **Arte original.** Nada de personagens, logotipos ou cenários de outros jogos, filmes ou franquias.
5. Paleta e mundo coerentes com a capa, `dist/kalandra/assets/capa/capa-base.jpg`:
   - pedra cinza-azulada com musgo;
   - bronze envelhecido;
   - portais e magia em verde-água, azul e violeta;
   - céu noturno estrelado.
6. **Margem segura:** o tocador põe faixas de cinema em cima e embaixo, cortando cerca de 6% de cada lado, e dá zoom de até 1,35×. Mantenha rostos e ações importantes nos **70% centrais** de cada quadro. As bordas podem ter só cenário.

## 3. Personagens

### Aurora, a protagonista
- **Rosto e cabelo idênticos ao prólogo:**
  - menina de uns 14 anos;
  - cabelo ruivo-acobreado ondulado, na altura do ombro;
  - sardas e olhos castanhos.
- **Roupa em Kalandra** (já recebeu o *Manto da Travessia*):
  - manto com capuz verde-azulado (teal) por cima da camiseta verde-azulada do prólogo;
  - calça escura e botas de couro marrons;
  - cinto de couro.
  - Siga a Aurora da capa do jogo (de costas, diante do portal).

### Vigia do Selo, chefe do Capítulo I
- Guardião de pedra azul-esverdeada, como um golem antigo.
- Coroa de bronze dourado e uma gema verde-água no peito.
- Rachaduras que brilham em verde-água.

### Regente das Raízes, chefe do Capítulo II
- Criatura vegetal grande, de raízes, cascas e cristais de vidro.
- Coroa de espinhos.
- Flores rosadas e sementes que brilham em verde-claro.

### Orven, o Regente Vazio, vilão que aparece no Capítulo II
- Figura alta e encapuzada, de manto escuro e rasgado.
- Coroa dourada **oca**, só o aro com o centro vazio.
- Olhos brancos brilhantes e dedos longos.
- Clima frio e violeta.

## 4. Quadro a quadro

As coordenadas `(x, y)` vão de 0 a 1 dentro de cada quadro de 768×512. O jogo ancora os balões e os brilhos nesses pontos. **Respeite as posições** para o balão sair da boca certa e o brilho cair no lugar certo.

Ao lado de cada quadro está o que o jogo escreve por cima: legenda, fala e câmera.

### `capitulo-archive.png`: Arquivo das Marés

O cenário do capítulo é uma biblioteca antiga, parcialmente alagada pela maré:
- colunas de pedra, estantes, estandartes teal e braseiros;
- água rasa e luminosa no piso.

**Quadro 1: o Vigia descansa**
- **Cena:** o Vigia do Selo se desfaz em partículas e fragmentos de luz teal, no centro do salão alagado.
- **Aurora:** pequena, à esquerda, protegendo os olhos com o braço.
- **Ancoragem:** o núcleo do brilho fica em **(0,50, 0,40)**. As partículas ocupam de (0,35, 0,15) a (0,65, 0,75).
- **Câmera:** zoom lento de 1,05 a 1,28, centrada em (0,5, 0,45).
- **Legenda do jogo:** "O Vigia do Selo enfim descansou."

**Quadro 2: os sinos e a maré**
- **Cena:** três grandes sinos de bronze balançam no alto do Arquivo. Embaixo, a maré recua pelas escadarias e revela lajotas antigas com runas.
- **Composição vertical:** sinos no **terço de cima**, água e escadas no **terço de baixo**.
- **Câmera:** panorâmica de cima para baixo, com y de 0,30 a 0,62.
- **Onomatopeias do jogo:** "DONG!" à direita, no alto (≈0,70, 0,30), e à esquerda (≈0,28, 0,36). Deixe ali o céu ou o teto livres.
- **Legenda do jogo:** "Os sinos do Arquivo voltaram a tocar. A maré recuou."

**Quadro 3: a visão do quarto**
- **Cena:** Aurora, de perfil, à esquerda, olha um espelho d'água vertical e luminoso que flutua à direita.
- **Na superfície do espelho:** o **quarto dela na Terra**, o mesmo do prólogo:
  - escrivaninha, luminária e celular carregando;
  - cama com edredom azul;
  - janela com prédios iluminados.
- **Ancoragem:**
  - rosto de Aurora em **(0,28, 0,38)**, de onde sai o balão;
  - centro do espelho em **(0,68, 0,45)**, que recebe o brilho;
  - espaço livre para o balão em volta de (0,30, 0,15).
- **Câmera:** zoom de 1,08 a 1,32, deslizando o foco de x 0,45 para 0,62.
- **Fala do jogo:** "Esse... é o meu quarto?"

**Quadro 4: a visão racha**
- **Cena:** close no espelho d'água rachando como vidro. O rosto surpreso de Aurora aparece refletido e repetido em vários cacos, com cacos brilhantes soltos no ar.
- **Ancoragem:** o centro **(0,50, 0,40)** recebe o "KRAC!" e um clarão branco.
- **Câmera:** começa em 1,3 e recua para 1,1, com tremor forte.
- **Legenda do jogo:** "Por um instante, a Terra pareceu perto demais."

### `capitulo-glasshouse.png`: Jardins de Vidro

O cenário do capítulo é uma estufa enorme em cúpula:
- arcos de ferro verde e painéis de vidro;
- trepadeiras, flores rosadas e plataformas;
- uma semente luminosa no coração do jardim.

**Quadro 1: o Regente se desfaz**
- **Cena:** o Regente das Raízes se desfaz em pétalas rosadas e sementes luminosas verdes, no centro da estufa. As raízes recuam pelo chão.
- **Aurora:** pequena, à esquerda.
- **Ancoragem:** o centro do efeito fica em (0,50, 0,45). As partículas ocupam de (0,30, 0,20) a (0,70, 0,80).
- **Câmera:** zoom de 1,05 a 1,25.
- **Legenda do jogo:** "As raízes soltaram o Regente. As sementes voltaram a brilhar."

**Quadro 2: a cidade no vidro**
- **Cena:** Aurora, de costas, diante de um enorme painel de vidro da estufa.
- **Refletido no vidro:** uma cidade moderna à noite e a fachada da **escola** dela (prédio largo, relógio, bandeira), com janelas acesas.
- **Ancoragem:** Aurora no centro-baixo, em **(0,50, 0,70)**, de onde sai o balão. Deixe o **canto superior direito** (≈0,75, 0,20) livre para o balão.
- **Câmera:** zoom de 1,05 a 1,20, subindo o foco de y 0,55 para 0,40.
- **Fala do jogo:** "É a minha cidade... a minha escola!"
- **Legenda do jogo:** "No vidro, a Terra apareceu outra vez."

**Quadro 3: Orven aparece**
- **Cena:** no mesmo vidro, as luzes da cidade se apagam e surge **Orven, o Regente Vazio**, com a mão espalmada no vidro do lado de dentro. Clima frio e violeta.
- **Ancoragem:** cabeça de Orven em **(0,50, 0,30)**, de onde sai o balão escuro. Deixe espaço livre para o balão em volta de (0,25, 0,20).
- **Câmera:** zoom de 1,10 a 1,35, centrada em (0,5, 0,35). O jogo ainda escurece a cena em violeta.
- **Fala do jogo (Orven):** "Lembrar só prolonga a dor, pequena estrangeira."

**Quadro 4: o vidro explode**
- **Cena:** close do vidro explodindo em estilhaços. Aurora protege o rosto com o braço, com cacos brilhando em volta.
- **Ancoragem:** o centro **(0,50, 0,40)** recebe o "KRAC!" e um clarão branco.
- **Câmera:** começa em 1,3 e recua para 1,1, com tremor forte.

## 5. Como testar no jogo

1. Na pasta do projeto, rode `node tools/serve.cjs` (porta 4173) e abra `http://127.0.0.1:4173/isometrico/sala.html`.
2. No console do navegador, rode:
   ```js
   AuroraChapterCine.play('archive')     // ou 'glasshouse'
   ```
3. Se a folha carregar, aparecem os seus quadros com a câmera, os balões e as legendas. Senão, aparece a reserva em pixel art de baixa resolução.
4. A folha é ignorada se for menor que 1536×1024.

O cache do navegador pode segurar a versão antiga. Use Ctrl+F5.

## 6. Lista de conferência

- [ ] Duas folhas PNG de 1536×1024, com 4 quadros de 768×512, sem bordas, na ordem certa.
- [ ] Mesmo estilo e mesma Aurora do prólogo, agora com o Manto da Travessia.
- [ ] Pixels nítidos, pontilhado, contornos finos e nada com cara de vetor ou de desfoque.
- [ ] Nenhum texto, balão, onomatopeia ou assinatura dentro da imagem.
- [ ] Rostos e ações nos pontos de ancoragem e dentro dos 70% centrais.
- [ ] Espaço livre onde entram os balões e os "DONG!"/"KRAC!".
- [ ] Testado com `AuroraChapterCine.play(...)` nos dois capítulos.

## 7. O que não fazer

- Não alterar `chapter-cine.js`, `room-scene.js` nem outros arquivos de código.
- Não trocar nomes de arquivo nem a pasta de destino.
- Não incluir arte de terceiros. Os sons e assets do projeto são CC0 ou originais.
