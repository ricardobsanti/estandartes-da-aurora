# Cenários de Véspera — 0.23

**Status: apresentação rejeitada pelo usuário. Removida da execução na revisão 0.24. O renderer ativo voltou a ser `moon-scene.js`. O conteúdo abaixo registra a experiência anterior, não o estado atual do jogo.**

Pedido: desmontar o Otherworld Legends do celular conectado, estudar o design de dungeons, criptas e salas e aplicar as ideias ao Aurora com cuidado.

## Estudo concluído

Instalação confirmada: Otherworld Legends 3.8.0, `com.chillyroom.zhmr.gp`. Coleta estática dos três APKs e seleção de 329 bundles de cenário. Foram preparadas seis pranchas de texturas e duas pranchas de sprites europeus, além da recuperação das hierarquias de 23 prefabs de salas. A engine identificada é Unity 2022.3.62f2.

Relatório e evidências: `C:\Projetos\Otherworld-Legends-Analise\README.md`. Os APKs e inventários grandes ficam fora deste repositório. Nenhum save, conta ou instalação do celular foi alterado. Não se trata do projeto-fonte original do jogo.

## Nova composição

O conjunto europeu gótico foi escolhido por combinar com as Criptas de Véspera. A família de materiais permanece coerente entre as salas; a diferenciação vem do piso, objetos, pontos focais e luz.

| Sala | Identidade aplicada |
| --- | --- |
| Pórtico da Vigília | Portal pontudo, nichos de armas, vitrais, dois guardiões de pedra e passadeira |
| Galeria das Correntes | Piso com faixas, estandartes, correntes, relicários e suprimentos junto às paredes |
| Cisterna das Raízes | Luz fria, pequenas poças, bacias elevadas, umidade e tochas quentes |
| Ossuário dos Nomes | Memoriais, relevos, relicários e sarcófagos com efígies |
| Santuário da Maré | Rosácea central, passadeira, estandartes, mesa de estudo e altar ritual |

Foram selecionadas 59 imagens nativas: pisos, painéis, móveis, esculturas, tochas e partes de bacia. Pixels decodificados sem reamostragem; transparências recortadas para apoiar os pés. O baú de ferro do Moonlighter já aprovado foi mantido. Tapetes, montagem de portais, sarcófagos, partículas e iluminação são composição específica do Aurora. Créditos e IDs dos recursos constam em `dist/isometrico/assets/otherworld/`.

`vespera-scene.js` é o renderer ativo; `moon-scene.js` fica como registro da apresentação anterior e não é carregado. Não há seletor de perspectiva. Parâmetros históricos continuam abrindo a cena atual.

## Cuidados funcionais

- Mantidas as cinco salas e seus encontros, a simulação, o inventário e as habilidades da 0.22.
- Nenhum buraco foi reintroduzido, nem na imagem nem nas colisões.
- Colisões das caixas, barris, mesas, estátuas e bacias ajustadas à base dos novos objetos.
- A névoa permanece ativa, animada sobre o chão e com área mais limpa perto do herói.
- Tochas com pedestal e quadros animados, luz dos vitrais e partículas discretas. Sem filtro de blur nos sprites.
- Enquadramento ampliado para caber a parede de 96 px. A largura máxima acompanha telas móveis para evitar esticar os pixels na horizontal.
- Nomes de passagens e mensagens de coleta mantêm Pixelify na camada de interface.

## Validação

- 51 testes de simulação aprovados.
- Sintaxe de todos os módulos aprovada.
- `test:vespera`: 59 recursos, câmera fixa, quatro URLs, névoa e travessia dos seis antigos buracos.
- `test:iso-adventure`: cinco salas conectadas, entradas/rotas livres, três encontros, portal e joystick.
- `test:details`: baú, coleta, inventário, mensagens e poças menores que 4% do piso, fora dos móveis.
- `test:skills`: Q/R/K, dano, lentidão, recargas e botões de toque.
- `test:design`: revisão das cinco salas, ausência do cenário anterior na rede, ausência de blur, pixels proporcionais e captura em 915×412.

Capturas em `art/otherworld-023/`. As imagens de revisão em `review/` ocultam apenas o cartão temporário de chegada para permitir examinar a arquitetura. As capturas de aventura e detalhes preservam a interface normal.

Os testes móveis desta etapa foram emulados no Edge; não houve execução desta versão do Aurora no aparelho físico. O conjunto é uma adaptação local para avaliação visual, não uma reprodução integral das salas ou dos shaders do Otherworld Legends.
