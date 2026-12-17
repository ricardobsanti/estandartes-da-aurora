# Capítulo I — Arquivo das Marés (0.32)

O antigo Arquivo de uma sala virou um capítulo completo. Aurora começa no Arquivo e segue pela porta leste.

## Mapa

```
            [Lanternas]─[Coral]
                 │         │
 [Arquivo]─[Galeria]   [Lanças]─[Santuário ♛]
                 │
              [Cofre]
```

| Sala | Mecânica | Inimigos |
|---|---|---|
| Arquivo das Marés | Registro dos vigias, baú, fonte | — |
| Galeria Alagada | Maré em ciclo (baixa 5 s, sobe 1,6 s, cheia 4,2 s, desce 1,6 s); na água o herói anda a 58% e o Cascudo fica mais rápido | Cascudo ×2, Eco ×2 |
| Salão das Lanternas | Sala escura, só a lanterna de Aurora ilumina. Selada até os 4 braseiros serem acesos (golpe ou F). Mariposas são atraídas pelo fogo e queimam nele | Mariposa ×4, Eco |
| Viveiro de Coral | Ninhos pulsam e geram larvas (até 3 cada); destruir o ninho mata suas larvas | Ninho ×2, Eco, Sentinela |
| Corredor das Lanças | 5 faixas de lanças em onda (aviso 0,75 s, golpe 12 de dano); também ferem inimigos | Sentinela, Cascudo, Eco |
| Cofre da Maré | Refúgio: baú e fonte que cura uma vez | — |
| Santuário do Selo | Chefe Vigia do Selo (260 PV), três fases | Vigia + invocações |

## Bestiário novo

- **Cascudo** — caranguejo de casco. De frente o casco reduz o dano a 20%; recolhe-se e rola pela sala, fica tonto ao bater na parede (dano ×1,5). Golpe pesado racha o casco.
- **Mariposa** — orbita Aurora, grita antes do mergulho. No escuro voa até braseiros acesos e se queima.
- **Ninho** — coral imóvel que pulsa e gera larvas.
- **Larva** — pequena, rápida, morre junto com o ninho e não deixa espólio.

## Vigia do Selo

1. Fase 1: rajadas de projéteis e ondas de choque em anel (role por cima delas).
2. Em 2/3 da vida invoca dois Ecos; as ondas ficam mais rápidas.
3. Em 1/3 invoca duas Mariposas, dispara rajadas de 5 e solta anéis duplos.

Vencido, deixa o Ovo de brasa (primeira vez na jornada) e o pergaminho da técnica. Depois de aprendida, um portal leva de volta a Kalandra.

## Interface

- Tela de título e pausa em texto sobre a cena (sem caixas), navegáveis por mouse, teclado e controle.
- Opção **Controles** com abas Teclado e mouse / Controle / Toque, mostrando cada ação, teclas e descrição.
- Opção **Som** com volumes de música e efeitos.
- Cartão de entrada de sala, apresentação do chefe e minimapa do capítulo no HUD.

## Som

`masmorra/som.js` liga cada evento do combate e do capítulo a amostras CC0 (ver `kalandra/sons/ORIGEM.md`), com camadas sintetizadas, ambiente de caverna, fogo que aumenta perto dos braseiros, água, gotas e passos molhados. A música troca entre exploração, sala escura e chefe.

## 0.32.1 — revisão visual

- **Criaturas em pixel art nativa** (`isometrico/creatures.js`): Cascudo, Mariposa, Ninho e Larva deixaram de ser desenhados com formas vetoriais e passaram a ser sprites pixel a pixel, no mesmo estilo do Eco e da Aurora — volumes com rampa de 5 tons e luz de cima à esquerda, contorno seletivo escuro, brilhos e olhos à mão. Cada criatura tem quadros próprios (andar, pinça erguida, bote, casco recolhido, rolagem, tontura, casco rachado; bater de asas e aviso de mergulho; respiração e pulso do ninho; rastejar e bote da larva).
- **Salão das Lanternas legível**: a escuridão virou uma máscara nítida (a cena não é mais escurecida por multiplicação nem lavada por luz difusa). A estrutura da sala aparece em penumbra, a luz cai em faixas de pixel ao redor da lanterna e dos braseiros acesos, braseiros apagados pulsam com brasa e anel tracejado, e os olhos das mariposas brilham no escuro.
