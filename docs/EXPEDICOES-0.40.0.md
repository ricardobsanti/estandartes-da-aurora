# Expedições e perseguição — 0.40.0

## Ordem variável nos três capítulos

Cada nova expedição recebe uma semente. As salas de exploração trocam de posição e adotam as portas do lugar que ocupam; isso muda os encontros ao longo do percurso. Ao revisitar uma sala na mesma expedição, seu lugar permanece igual.

O primeiro ambiente e o chefe preservam sua função narrativa. As plataformas secretas dos Jardins e os pares de salas ligados às comportas da Floresta mantêm as relações necessárias para funcionar. Não se embaralham arbitrariamente as dependências dos puzzles. As quantidades de salas, os segredos, os itens e a história permanecem disponíveis. Os cartões e o minimapa usam as salas da expedição corrente.

Objetos próximos às novas entradas são reposicionados para manter o corredor de chegada livre; as luzes ligadas a eles acompanham o deslocamento. A Floresta conserva sua preparação de colisão e margens junto às pontes. Textos que presumiam a direção antiga foram ajustados.

## Monstros da Floresta dos Ecos

- Caminhos são recalculados quando Aurora muda de posição, o trajeto é bloqueado ou falta progresso.
- Os pontos do caminho são simplificados por visibilidade; a velocidade muda suavemente e a colisão permanece ativa.
- A separação local atua ao lado do deslocamento, evitando que monstros vizinhos anulem sua marcha.
- Nas pontes, os perseguidores mantêm distância do que está à frente e se alinham ao tablado. Um ajuste entre os corpos resolve contatos sem teleportar e sem empurrar para a água.
- Sapos e tocos procuram outra posição se Aurora estiver distante ou protegida por um obstáculo; também saem do tablado quando necessário. A preparação e o disparo continuam próprios de cada espécie.

## Cenário

No Acampamento das Lanternas, a fonte passou para a diagonal do fundo (125,82) e a tenda principal para o primeiro plano (270,312). O córrego parte da fonte real até a borda, com sua queda na margem. Colisões de carroças e tendas acompanham o espelhamento; a fogueira também muda de lado com a ilustração. A revisão das composições considera a orientação, as novas portas e as áreas de circulação.

## Verificações

Trinta sementes em cada capítulo: variação, quantidade de salas, entradas e vizinhos. Vinte florestas/estufas para verificar comportas e plataformas secretas. Simulação de perseguição contornando árvore e cinco monstros cruzando pontes nas duas orientações, com verificação de colisão e espaço entre os corpos. O navegador registra a perseguição real e a composição do Acampamento.
