# Resultados 001: Mesa compartilhada

Medições dos critérios de sucesso da [spec](spec.md), feitas em 2026-12-26.

| Critério | Resultado | Situação |
| --- | --- | --- |
| **SC-001:** entrar em menos de 30 s | Cada um dos 5 jogadores entrou dentro do limite, em teste automático. O tempo de uma pessoa digitando não foi medido | Atende no teste |
| **SC-002:** 95% dos movimentos em até 200 ms | 120 ms entre navegadores; 4 ms entre servidor e conexões, sem navegador | Atende, medido em uma só máquina |
| **SC-003:** mesmo estado após 100 movimentos | Mestre e os 2 jogadores que veem os tokens terminaram iguais, em 10 de 10 repetições | Atende |
| **SC-004:** 60 quadros por segundo em 8 GB | Sem medição em vídeo integrado. Com uma RTX 4060: 143,9 | **Pendente** |
| **SC-005:** nada sobre tokens ocultos | Os 3 jogadores sem visão não receberam nenhum dado dos tokens | Atende |
| **SC-006:** estado igual após reiniciar | Posições, donos e tocha restaurados, em teste automático e após 73 mil movimentos | Atende |
| **SC-007:** memória após 30 minutos | Aba: 735 MB de 1024 MB. Servidor: 70 MB de 300 MB, com 18 mil movimentos | Atende sem placa de vídeo. **Pendente** em vídeo integrado |

## Como foi medido

- **Máquina:** 8 GB de memória, 2 núcleos, Linux, sem placa de vídeo. O Chrome desenhou por software, então os quadros por segundo não valem para a meta.
- **SC-001, SC-003 e SC-005:** `e2e/tests/full-table.spec.ts`, com um mestre e 5 jogadores, cada um em seu navegador.
- **SC-002:** o mesmo teste registra o atraso. Todos os navegadores e o servidor dividiram a mesma máquina, então não há o tempo da rede local.
- **SC-006:** `e2e/tests/continue-session.spec.ts` e um ensaio contínuo no servidor.
- **SC-007, aba:** `npm run benchmark -- --seconds 900`, que dura 30 minutos. A aba foi de 703 MB para 735 MB.
- **SC-007, servidor:** 6 conexões em movimento por 31 minutos. O processo cresceu de 57 MB para 70 MB, cada vez mais devagar. Em outro ensaio, com limpeza forçada, a memória em uso ficou parada em 20 MB durante 73 mil movimentos, sem sinal de vazamento.

## Pendente

Medir o SC-004 e o SC-007 em um computador com 8 GB de memória e vídeo integrado, com o servidor e o navegador na mesma máquina:

```bash
npm ci
npm run benchmark
npm run benchmark -- --seconds 900
```

O primeiro ensaio dura cerca de 1 minuto, e o segundo, 30. A T14 só termina depois dessa medição, como define o [plano](plan.md).
