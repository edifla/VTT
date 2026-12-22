# Tarefas 001: Mesa compartilhada

Cada tarefa é uma issue, um branch e um pull request, com testes incluídos. Os critérios de conclusão estão no Jira.

| Tarefa | Jira | Entrega | Depende de | Histórias |
| --- | --- | --- | --- | --- |
| T01 | VTT-12 | Base do monorepo e verificações de qualidade | | Todas |
| T02 | VTT-13 | Geometria de movimento, luz e visão | T01 | 2, 3, 4 |
| T03 | VTT-14 | Protótipo de desempenho da iluminação | T02 | 4 |
| T04 | VTT-15 | Contratos e tipos compartilhados | T01 | Todas |
| T05 | VTT-16 | Persistência do mundo em JSON | T04 | 5 |
| T06 | VTT-17 | Senha do mestre, entrada e sessão no servidor | T05 | 1 |
| T07 | VTT-18 | Cadastro de jogadores no servidor | T06 | 1 |
| T08 | VTT-19 | Telas de entrada e de cadastro | T07 | 1 |
| T09 | VTT-20 | Conexão em tempo real e presença | T06 | 1, 5 |
| T10 | VTT-21 | Mover e entregar tokens no servidor | T02, T09 | 2, 3 |
| T11 | VTT-22 | Mapa e tokens no navegador | T03, T08, T10 | 2, 3 |
| T12 | VTT-23 | Luz, escuridão e tocha na mesa | T11 | 4 |
| T13 | VTT-24 | Reconexão e encerramento seguro | T11 | 5 |
| T14 | VTT-25 | Testes de ponta a ponta e critérios de sucesso | T12, T13 | Todas |

## Ordem

```mermaid
flowchart LR
    T01 --> T02 --> T03 --> T11
    T01 --> T04 --> T05 --> T06
    T06 --> T07 --> T08 --> T11
    T06 --> T09 --> T10 --> T11
    T02 --> T10
    T11 --> T12 --> T14
    T11 --> T13 --> T14
```

## Pontos de verificação

1. **Antes da T11:** a iluminação atinge as metas de desempenho e memória na máquina de referência. Se não atingir, o plano é revisto antes de seguir. O protótipo da T03 já foi medido em uma máquina mais forte.
2. **Depois da T08:** mestre e jogador entram na mesa pelo navegador.
3. **Depois da T11:** os dois veem o mesmo token se mover, e a parede bloqueia.
4. **Depois da T14:** a spec está completa.
