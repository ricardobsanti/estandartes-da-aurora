# Passagens no mapa — 0.40.7

O desenho do caderno mostra cadeado fechado e linha tracejada quando há bloqueio em algum sentido. Cadeado aberto e linha contínua indicam ligação liberada nos dois sentidos. A legenda usa formas diferentes além da cor.

Selecionar uma sala lista suas saídas conhecidas por direção e número da sala vizinha. Cada saída mostra seu estado e motivo: puzzle, combate, passagem submersa, mecanismo ou sentido sem saída. Travessias elevadas dos Jardins identificam a necessidade de saltar. A entrada numa sala pode estar livre mesmo que a saída dela ainda esteja bloqueada; os detalhes distinguem esses sentidos.

São consultados os estados reais de portas, limpeza da sala e exitLocks. Comportas não liberam a passagem antes do fim do escoamento. Nenhuma ligação, direção ou marcador é exibido para salas ainda não visitadas. A consulta não altera a simulação.

Validação: regras de sigilo e direcionalidade, puzzles, combate, travessias elevadas, estados das comportas e renderização nos três capítulos.
