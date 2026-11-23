# Estandartes da Aurora — alfa 0.1

Primeira versão jogável do universo descrito em [GDD.md](GDD.md). RPG solo no navegador com cidade e campos de caça. Esta entrega valida arte, navegação e o ciclo inicial de jogo; ainda não é o servidor MMO.

## Executar

Instale Node.js e execute `npm run dev` nesta pasta. Abra `http://127.0.0.1:4173`. O jogo não precisa de dependências de produção nem de uma etapa de build. Os arquivos publicáveis estão em `dist/`.

## Conteúdo funcional

- Seis classes com aparência, arma, alcance e habilidade inicial.
- Até seis personagens salvos neste navegador, com seleção e retomada.
- Cidade, região de caça, quatro NPCs e uma sequência de missão.
- Movimento por WASD ou clique com busca de caminho e colisões.
- Seleção de inimigo, ataque básico automático, habilidade, ímpeto e poção.
- Besouros, javalis, limos e chefe regional, com retorno e reaparecimento.
- Vida, energia, experiência, níveis, moeda, compra de poções e descanso.
- Arma de missão que pode ser equipada e aumenta o ataque.
- Primeira ascensão de cada classe, liberada no nível 3 nesta demonstração.
- Inventário, ficha de personagem, mapa, minimapa, som e exportação de progresso.

## Controles

WASD ou setas: mover. Clique no chão: caminhar. Clique em criatura: selecionar e atacar quando estiver ao alcance. Espaço: ataque. 1: habilidade. 2: ímpeto. 3: poção. F: conversar. B: mochila. C: personagem. M: mapa. Esc: menu ou fechar painel.

## Persistência e limites

O progresso usa `localStorage`. É específico deste navegador e endereço; não sincroniza entre dispositivos. O menu oferece exportação de cópia JSON, mas importação ainda não está disponível. Limpar os dados do site apaga o progresso local.

A rede, login, chat entre jogadores, atributos distribuíveis, guildas e as evoluções T3/T4 ainda não foram implementados. A primeira ascensão altera título, bônus e aura; uma nova armadura animada está pendente. As animações atuais dos personagens usam oscilação, inclinação e efeitos sobre uma pose ilustrada; sprites direcionais de caminhada e ataque serão necessários para aproximar a animação final do vídeo de referência. Prioridade de controle: computador com teclado e mouse.

O mapa atual é uma imagem de cenário integrada à navegação, com áreas de colisão desenhadas no código. A produção de novos mapas deve migrar para camadas de tiles/objetos, para permitir oclusão de telhados, vegetação reativa e manutenção mais precisa.

## Verificação

`npm install` instala apenas as ferramentas de desenvolvimento. `npm test` verifica progressão, bônus e validação de nomes. `npm run test:browser`, com o servidor local aberto, usa Playwright e o Edge instalado para percorrer criação, missão, navegação, combate, recompensa, equipamento, ascensão e persistência após recarregamento. O caminho do Edge pode ser sobrescrito com `EDGE_PATH`.

Os testes de navegador usam entradas reais de mouse e teclado. O gancho `auroraDebug()` expõe somente uma cópia do estado para inspeção.

## Referência de gameplay

Foi analisada a gravação fornecida pelo usuário, de 21,4 segundos, 3438 × 1396, 30 FPS. Observações: câmera ampla seguindo o herói, floresta densa e colorida, personagens pequenos, monstros legíveis, projéteis curvos, números de dano e apresentação de rank/recompensa. Não se inferiu arquitetura de rede ou regras completas a partir dessas imagens. A gravação e seus quadros não são distribuídos com o jogo.

## Arte e fontes

O cenário, o atlas de heróis e o atlas de criaturas foram gerados para este projeto com a ferramenta integrada de geração de imagens. Os sprites são recortados durante a renderização; nenhum recurso de ARCMMO ou Ragnarok foi extraído. Consulte [ART.md](ART.md) para a direção dos prompts. Cinzel e Inter: Google Fonts, licenças OFL incluídas nos arquivos distribuídos.

## Próximos marcos

1. Sprites com animações direcionais e mapas com camadas editáveis.
2. Servidor autoritativo e duas contas compartilhando cidade e combate.
3. Inventário e missões persistidos no servidor, com proteção contra duplicação.
4. Grupos, atributos, especializações alternativas e expansão gradual de conteúdo.
