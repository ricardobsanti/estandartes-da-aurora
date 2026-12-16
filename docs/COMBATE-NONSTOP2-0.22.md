# Combate, habilidades e névoa — 0.22

Continuação autorizada do estudo do Nonstop 2 instalado no celular. Foco escolhido: combate e habilidades. Evidência local: `C:\Projetos\Nonstop2-Analise\README.md` e tabelas/índices em `inventory/` desse diretório. O estudo identificou diferenciação de alcance/cadência nas armas e fases de preparação, contato, execução e recarga nas skills. A implementação abaixo é do Aurora; não incorpora o binário ou o projeto Unity do outro jogo.

## Habilidades jogáveis

| Habilidade | Tecla | Preparação | Recuperação | Recarga | Efeito |
| --- | --- | --- | --- | --- | --- |
| Giro da Brasa | Q | 0,22 s | 0,38 s | 6 s | Um acerto por inimigo ao redor, alcance 54 px, dano 1,25× ataque |
| Sopro Boreal | R | 0,32 s | 0,30 s | 8 s | Cone frontal de 75°, alcance 92 px, dano 0,8× e lentidão por 3 s |

São valores de balanceamento próprios em pixels lógicos do Aurora, não cooldowns recuperados do Nonstop 2. Lentidão reduz a velocidade de perseguição e o avanço dos estados de ataque do inimigo para 55%. A animação do giro percorre as vistas do herói; efeitos usam rastros e cristais rasterizados no canvas lógico.

As habilidades começam em movimento ou guarda, sem cancelar golpes em andamento. Receber dano interrompe a preparação e mantém a recarga consumida. Após a execução, rolar cancela a recuperação. Habilidades respeitam linha de visão das colisões e não abrem baús. Alvorada permanece em K e conserva seu sistema de energia. Q deixa de ser atalho alternativo da Alvorada.

Recargas persistem ao mudar de sala. Um toque recebido durante a pausa de impacto é preservado até o próximo passo de simulação. Teclado, botões de toque e controle são atendidos: RT para Giro, clique do analógico direito para Sopro e RB para Alvorada. No celular, contadores e máscara de recarga aparecem nos novos botões, com rótulos acessíveis.

## Armas

Sabre mantém o ritmo anterior. Lâmina de Cobre tem tempos 10% maiores e alcance 5% maior. Ferro Antigo tem tempos 40% maiores, alcance 20% maior e impacto 35% maior. Lâmina Rúnica tem tempos 10% menores e alcance 10% maior. O atributo de ataque continua vindo da arma equipada.

Animação, janela de contato e recuperação acompanham esses tempos. Dados do golpe são fixados no início para que equipar outra arma pelo diário não altere um ataque já iniciado. O dano continua ocorrendo durante contato, inclusive quando um quadro atravessa a janela inteira.

## Névoa restaurada

A substituição do renderer havia definido `AuroraIso.fog=false` e deixado de chamar o véu de profundidade. A cena nativa agora reaproveita `depthFog`, com a área próxima ao herói mais limpa. Bancos translúcidos animados passam sobre o piso, mais densos na cisterna. Nenhum filtro de blur é aplicado aos sprites ou à interface. O parâmetro diagnóstico anterior `nitido` continua desativando a névoa.

## Verificação

- 51 testes de simulação aprovados, incluindo oito regressões de habilidades/armas.
- Verificação de sintaxe aprovada.
- `test:skills`: teclas Q/R/K, aplicação de dano/lentidão, repetição bloqueada e sete botões de toque sem sobreposição em 915×412.
- `test:moon-scene`: câmera fixa, buracos removidos, névoa ativa por padrão, diferença visual e animação da névoa, sem filtro de blur.
- `test:iso-adventure`: cinco salas, três encontros, portal e joystick aprovados.
- Capturas em `art/combat-022/`, ignorado pelo Git.

Celular validado por emulação de toque no Edge; esta etapa não inclui teste físico das novas habilidades no aparelho. O equilíbrio entre dano, alcance e recarga ainda deve ser avaliado jogando.
