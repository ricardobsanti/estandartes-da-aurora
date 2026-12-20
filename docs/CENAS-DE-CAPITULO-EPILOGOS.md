# Epílogos ilustrados — 0.38.10

O capítulo continha quatro quadros ilustrados, seguidos de dois planos procedurais antigos. A mudança mantém o mesmo acabamento até a conversa com Iara e a conclusão dos dois capítulos.

## Arte e composição

Arquivo final: `dist/kalandra/assets/capitulos-epilogos.png`, 1536×1024, quatro quadros de 768×512, sem bordas nem texto incorporado.

| Quadro | Uso |
| --- | --- |
| Superior esquerdo | Aurora com o Manto da Travessia conversa com Iara no Pátio após o Arquivo |
| Superior direito | Vista dos Jardins de Vidro, próximo destino após o Arquivo |
| Inferior esquerdo | Iara explica quem é Orven após os Jardins |
| Inferior direito | Ruínas e reflexo distante de Orven, fundo do encerramento do Capítulo II |

Aurora mantém cabelo ruivo solto até os ombros e o manto azul com bordado dourado. Iara conserva turbante marfim, roupa ameixa, xale dourado e cristal verde-água. Não usar a Aurora de roupa cotidiana após a batalha.

## Prompt de produção

Ferramenta: geração de imagens integrada (`image_gen`), com as duas folhas de capítulo como referências de estilo e personagem, e o print do diálogo antigo apenas como referência de traje da Iara.

Criar uma folha PNG 1536×1024 com quatro quadros de 768×512, sem bordas, calhas, texto ou interface. Continuar o acabamento de quadrinho em pixel art detalhado das folhas dos capítulos: agrupamentos de pixels nítidos, contornos finos, proporções naturais e luz noturna em azul/teal contrastando com lanternas âmbar. Preservar a identidade da adolescente Aurora, cabelo ruivo ondulado solto até os ombros, manto azul-petróleo bordado em ouro, túnica cinza, calça escura e botas. Iara é uma mulher mais velha de pele morena, cabelo prateado em turbante marfim, robe ameixa bordado, xale dourado e cajado de madeira com cristal teal. Não copiar o cenário simples, as proporções chibi, os sprites ou a interface do print.

Quadro superior esquerdo: conversa das duas no Pátio da Travessia, piso de pedra com bússola, musgo, balaustrada, lanternas, portal teal e ruínas flutuantes. Aurora à esquerda ouve preocupada; Iara à direita explica gentilmente. Rostos na faixa central; reservar o quarto inferior para o diálogo. Superior direito: plano cinematográfico de uma grande estufa gótica em bronze e vidro azul, vegetação, flores rosas e ponte de pedra. Pequena Aurora de costas no canto inferior esquerdo; área central escura para o título. Inferior esquerdo: outra composição no Pátio, sobre o ombro de Aurora à esquerda, Iara preocupada à direita erguendo discretamente o cajado ao explicar Orven; espaço inferior para o diálogo. Inferior direito: ruínas flutuantes, noite azul-violeta, arco de portal de bronze quebrado e pequeno reflexo distante de Orven no alto à direita, capuz roxo, rosto pálido angular, olhos brancos e halo fino dourado. Centro livre para o título. Sujeitos importantes nos 70% centrais de cada quadro, permitindo pequenos movimentos de câmera.

## Integração e validação

`chapter-cine.js` carrega as duas folhas antes de iniciar, usa os quatro quadros principais e acrescenta dois planos ilustrados. Os balões, títulos, partículas, trilha, câmera e legendas continuam no tocador. O texto de Iara é preservado; o cartão final é sobreposto à nova ilustração.

`npm run test:chapter-endings` percorre os seis planos de cada capítulo, verifica que todos continuam ilustrados, captura diálogo/conclusão e confirma o retorno sem alterar o progresso. A reprodução é acessível em **Rever cenas**, no menu principal ou na pausa do Pátio.

## Animação e legendas — 0.38.11

`chapter-motion.js` anima recortes localizados das texturas originais, sem substituir a arte por sprites: brisa no cabelo e manto, piscadas desenhadas com o próprio olho original e movimento discreto da boca da Iara durante suas falas. A textura é atualizada em 18 poses por segundo e desenhada sem suavização. Há somente um quadro de trabalho por painel, evitando acumular imagens na memória.

`chapter-tracks.js` concentra as falas dos seis planos de cada capítulo. As legendas aparecem completas no rodapé, em trechos curtos, com tipografia pixelada clara e contorno escuro. Não há balões nem digitação/blips. O interlocutor continua identificado para leitores de tela.

O balanço dos sinos acompanha os instantes das notas. Luz de dissolução, reação da câmera e estilhaços seguem os marcos de áudio. Cada plano tem seu próprio barramento de efeitos, que é silenciado em fade ao avançar ou sair, evitando notas atrasadas na galeria. Música e preferências de volume são preservadas.

Com movimento reduzido, os painéis permanecem estáticos, sem tremor, partículas ou flash de quebra. As legendas e os sons continuam disponíveis.

Validação: testes de duração/continuidade de legendas; comparação de pixels para confirmar movimento e fidelidade estática; teste dos eventos dos sinos; reprodução dos seis planos dos dois capítulos; legibilidade em 844×390 e retorno à galeria.
