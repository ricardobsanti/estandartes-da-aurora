# As Criptas de Véspera — 0.13.0

A direção isométrica aprovada passa a ser a entrada principal. A expedição reúne cinco salas compostas manualmente: Pórtico da Vigília, Galeria das Correntes, Cisterna das Raízes, Ossuário dos Nomes e Santuário da Maré. Há duas rotas até o ossuário e três encontros de combate; limpar a sala abre suas grades. O último encontro libera o portal de conclusão.

## Ambiente

Oito novos objetos originais ampliam o atlas: fonte, arco quebrado, vegetação, lanterna, escrivaninha, placa funerária, abóbada desabada e bica. As bases e volumes seguem a projeção 2:1. Água rasa tem reflexos e ondulações; folhas, estandartes, lanternas e pequenos insetos acrescentam movimento. O ossuário possui nichos, e o santuário tem um desenho discreto no piso. A paleta mantém pedra fria e luzes locais, sem tapetes dominantes ou mosaicos multicoloridos.

Objetos sólidos possuem colisão nos pés; a abertura do arco é transitável. Os objetos altos ficam translúcidos quando escondem o herói. Continuam a ordenação por profundidade, a parede frontal rebaixada, as sombras e o pequeno zoom de combate.

Moonlighter e os estudos locais anteriores orientaram a composição, a leitura dos ambientes e os detalhes funcionais. Nenhuma textura ou sprite proprietário extraído foi incluído: os novos recursos são próprios. A proveniência está em ISOMETRICO-0.13-ARTE.json.

## Acesso e controles

- `/isometrico/`: nova jornada de cinco salas.
- `/isometrico/?camara=1`: câmara anterior para comparação.
- `/isometrico/?expedicao=1`: expedição aleatória anterior.
- `/masmorra/`: versão anterior vista de cima.

PC: WASD para mover, J para atacar, Espaço para rolar (segurar para correr), L ou botão direito para defender/aparar, E para tônico, K para Alvorada e I para diário. Celular: paisagem, joystick e botões.

## Verificação e limites

O teste `test:iso-adventure` verifica conectividade, portas recíprocas, chegadas, inimigos e rotas livres de colisão em todas as salas. Atravessa a primeira porta com teclado real no navegador, compara quadros animados da cisterna e testa o joystick com eventos de toque em celular emulado. A limpeza dos encontros usa dano controlado pela API de combate para validar loot, grades e portal; isso não equivale a completar manualmente toda a campanha. O teste da câmara verifica ataque pelos controles reais.

Progresso apenas durante a sessão. Ainda não há servidor MMO, salvamento persistente ou animações diagonais novas para os atores. A água é rasa e decorativa. Esta rodada não foi testada em celular físico.
