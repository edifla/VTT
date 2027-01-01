# Tarefas 002: Layout da mesa

Cada tarefa é uma issue, um branch e um pull request, com testes incluídos. Os critérios de conclusão estão no Jira. O [plano técnico](plan.md) (T01) pode ajustar as demais.

| Tarefa | Jira | Entrega | Depende de | Histórias |
| --- | --- | --- | --- | --- |
| T01 | VTT-36 | Plano técnico | | Todas |
| T02 | VTT-37 | Cor e presença dos participantes para todos e metros por quadrado, no servidor | T01 | 3, 5 |
| T03 | VTT-38 | Mapa na tela inteira, ferramentas e painel com abas | T01 | 1 |
| T04 | VTT-39 | Selecionar o token no mapa e menu "Quem controla" | T02, T03 | 2 |
| T05 | VTT-40 | Ferramenta Luzes | T02, T03 | 5 |
| T06 | VTT-41 | Lista "Na mesa" e janela de jogadores | T02, T03 | 3, 4 |
| T07 | VTT-42 | Conferência de tela pequena, acessibilidade e desempenho | T04, T05, T06 | Todas |

## Ordem

```mermaid
flowchart LR
    T01 --> T02 --> T06
    T01 --> T03 --> T06
    T02 --> T04
    T02 --> T05
    T03 --> T04 --> T07
    T03 --> T05 --> T07
    T06 --> T07
```

## Pontos de verificação

1. **Depois da T01:** o dono aprova o plano.
2. **Depois da T03:** o layout novo está de pé, e as funções atuais continuam acessíveis em um painel provisório.
3. **Depois da T07:** a spec está completa, sem o painel provisório.
