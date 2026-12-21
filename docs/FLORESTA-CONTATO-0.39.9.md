# Floresta dos Ecos — contato 0.39.9

## Travessia
O rio cheio é água profunda e impede movimento terrestre, inclusive rolamento, dash e pulo. A ponte usa os mesmos limites físicos do tablado desenhado; somente a faixa da ponte permite atravessar o rio. Os rios desviam das portas junto às extremidades para que os pontos reais de entrada continuem em terra firme. A curva nova é compartilhada entre colisão, correnteza, margem, espuma e vertedouro. Nascentes de cachoeira continuam alinhadas ao centro local do canal.

Monstros terrestres procuram caminhos usando a ponte; criaturas voadoras conservam o sobrevoo. A malha de navegação leva em conta o nível da água, evitando manter uma malha antiga após drenar. Pontos de surgimento são ajustados para locais válidos. Os bloqueios de passagens secretas continuam aguardando a conclusão das comportas. Após drenar completamente, o pequeno leito residual pode ser atravessado como água rasa.

## Contato e passos
As poças e os córregos rasos têm geometria compartilhada entre renderização e detecção de contato. Ondulações e pequenos respingos são emitidos pela distância efetivamente percorrida por Aurora e monstros terrestres. Não se repetem quando o ator fica parado, teleporta ou está no ar. As partículas são recortadas pela superfície rasa e mantêm o raster nativo. Movimento reduzido mantém um aro discreto em desvanecimento, sem lançar gotas.

O mesmo evento de contato escolhe o som: madeira tem batida grave e ressonância curta; pedra usa as amostras de passo existentes com um ataque mais seco; água usa bolhas e ruído filtrado curto. Os passos dos monstros têm volume menor e atenuação por distância. O gerador antigo de passos é desativado somente na floresta para evitar duplicação. Não há novos arquivos de áudio externos.

## Composição e recompensas
Todas as estátuas de guardião foram aproximadas da parede posterior, com o fundo do pedestal a 16 unidades da base da alvenaria. Totens e outros interativos que ocupavam a ponte ou o canal foram reposicionados em terreno firme. Os baús de recompensa deixam a ponte livre. Loot que cai na água profunda é acomodado na margem acessível.

A miniatura `forest-postcard-v9.png` é uma renderização real atualizada pelo utilitário existente.

## Testes
Cobrem colisão com água profunda nas duas orientações, movimento de salto/dash, travessia real, voo, pontos de surgimento, caminhos até as entradas, poças, emissão de contatos sem repetição parado, posição das estátuas, baús, seleção dos sons e renderização dos efeitos. Há regressões para comportas, navegação, combate e progressão.
