# Correção 0.5.1 — continuidade do desenho

Relato recebido: após entrar, o HUD e o minimapa apareciam, mas o cenário principal ficava vazio.

## Reprodução e correção

A revisão 0.5 expunha funções comuns, como `render`, `frame`, `resize` e `reset`, no escopo global da página. Um teste que substitui essas funções enquanto as imagens carregam interrompeu o ciclo do jogo: o personagem não se deslocava após a entrada. Esse teste demonstra uma fragilidade real; a origem exata da interferência no navegador do usuário não foi confirmada.

O motor agora fica em uma função isolada. Somente os dois ganchos de inspeção com nomes específicos continuam expostos. O cenário recebe um desenho completo após carregar a arte, antes de habilitar a entrada. Cada desenho reinicializa transformação, composição, transparência e filtro do canvas. Se houver erro no ciclo, ele mostra uma mensagem e mantém o agendamento dos quadros, em vez de desaparecer silenciosamente.

As referências do HTML foram atualizadas para 0.5.1 para buscar os scripts corrigidos mesmo em navegadores que tenham arquivos anteriores em cache.

## Verificação

`tests/santuario-rendering.cjs` usa carregamento lento de imagens e funções globais externas com nomes conflitantes. Verifica pixels efetivos da cena, deslocamento do personagem e continuidade após redimensionar a janela de 3440 × 1305 para 1082 × 426. O teste falhava antes da correção e passou depois. As regras existentes e o ciclo completo de três ecos e ativação do santuário também foram verificados.
