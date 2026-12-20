# Auditoria das sequências cinematográficas — 0.38.13

## Ordem verificada

- Abertura RibS, com a assinatura by Dona Sogra!! → menu principal. A abertura não inicia a jornada sozinha.
- Iniciar/rever prólogo: cartão Terra → quarto/noite → despertar/clarão → sucção pelo portal → queda → pouso → transição para o Pátio.
- Arquivo das Marés: Vigia se desfaz → sinos/maré → visão do quarto → espelho racha → Iara → capítulo concluído.
- Jardins de Vidro: Regente se desfaz → cidade/escola → Orven → vidro se rompe → Iara → capítulo concluído.
- Ao vencer um capítulo pela primeira vez: conclusão salva uma vez → cena → retorno ao Pátio. Revisitar um capítulo concluído não repete automaticamente a cena nem a recompensa inicial. A galeria permite rever sem alterar o progresso.

## Correções

1. O prólogo só indicava estar ocupado depois de carregar a imagem. Durante esse intervalo, cliques repetidos podiam criar partidas cinematográficas concorrentes. Agora o carregamento também bloqueia novas entradas e comandos antecipados não mudam a ordem.
2. A carga da imagem podia ficar pendente indefinidamente se falhasse. Há validação, limite de oito segundos, retorno ao menu com aviso e nova tentativa. Uma resposta tardia não abre a intro depois do erro. Não se marca o prólogo como concluído por uma falha de carga.
3. A cena de capítulo passava a aceitar nova reprodução antes de terminar seu fade de saída. A saída agora permanece ocupada até remover o elemento antigo; a conclusão usa referências locais e ocorre uma única vez. O laço não continua desenhando depois de terminar via controle.
4. A dungeon permanecia atualizando por baixo da cutscene. O laço agora congela simulação e entradas durante carregamento, exibição e saída da cena.

## Validação

- `npm test` e `npm run check`.
- `npm run test:cinematic-order`: carregamento lento, cliques duplos, imagem ausente, timeout/resposta tardia, ordem Ribs/menu, **reprodução natural dos seis planos de cada capítulo, sem pulá-los**, cues sem duplicação e bloqueio de reentrada durante a saída.
- `npm run test:cinematic-return`: fluxo real do botão de retorno na dungeon, tempo de simulação congelado, cena antes da navegação e uma única recompensa nas primeiras conclusões dos dois capítulos.
- `npm run test:prologue`: prólogo completo até o Pátio, replay, pular com teclado/Xbox emulado, som e movimento reduzido.
- Regressões da galeria, vinheta, crédito, animação/legendas e jogabilidade Web.

Os testes de navegador usam Edge/Playwright no Windows. O controle é emulado; esta auditoria não substitui uma conferência com o dispositivo físico. Falhas de rede são simuladas deliberadamente. O relatório descreve os cenários verificados, sem prometer ausência absoluta de erros em qualquer equipamento ou conexão.
