# Modelo de dados 001: Mesa compartilhada

## Arquivos

```text
<WORLDS_PATH>/default/
├── world.json        participantes
├── scene.json        cena, tokens, paredes e luzes
├── sessions.json     sessões ativas
├── assets/           imagens do mapa e dos tokens
└── backups/          10 cópias mais recentes
```

Todo arquivo tem `schemaVersion`, para permitir migrações.

| Arquivo | Versão atual | O que mudou |
| --- | --- | --- |
| `world.json` | 2 | Cada participante tem `color` |
| `scene.json` | 2 | A cena tem `metersPerSquare` |
| `sessions.json` | 1 | |

Um arquivo na versão 1, inclusive o de um backup, continua aceito. Ele é convertido na memória ao abrir: as cores são dadas na ordem do cadastro, e a cena recebe 1,5 metro por quadrado. O arquivo só muda no disco na próxima gravação dele. Uma versão anterior do VTT não abre um arquivo na versão 2.

## Coordenadas

- **Tokens:** ocupam um quadrado, dado por `column` e `row`, a partir de 0 no canto superior esquerdo.
- **Paredes e luzes:** usam pontos em unidades de quadrado, que aceitam frações. O ponto `{ x: 4.5, y: 2.5 }` é o centro do quadrado de coluna 4 e linha 2.
- **Alcances:** medidos em quadrados, em linha reta.

## Entidades

### Participant

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id` | texto | Único, gerado pelo servidor |
| `name` | texto | 1 a 30 caracteres, sem espaços nas pontas; único, sem diferenciar maiúsculas |
| `role` | `'gm'` ou `'player'` | Existe exatamente um `'gm'` |
| `color` | nome da cor | `amber` para o mestre; `coral`, `blue`, `green`, `violet`, `pink`, `teal` ou `silver` para o jogador |
| `passwordHash` | texto ou `null` | Obrigatório para o mestre; nunca sai do servidor |

O servidor escolhe a cor no cadastro: a menos usada entre as de jogador e, no empate, a primeira da lista. Ela não muda quando alguém é renomeado ou removido.

A conexão não é gravada: fica apenas em memória.

### Session

| Campo | Tipo | Regra |
| --- | --- | --- |
| `tokenHash` | texto | Hash do identificador guardado no cookie |
| `participantId` | texto | Participante existente |
| `expiresAt` | data | 30 dias após o último uso |

### Scene

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id`, `name` | texto | |
| `columns`, `rows` | inteiro | 1 a 200 |
| `metersPerSquare` | número | Maior que 0 |
| `backgroundUrl` | texto | Caminho dentro de `assets` |
| `tokens` | lista de `Token` | |
| `walls` | lista de `Wall` | |
| `lights` | lista de `Light` | |

### Token

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id`, `name` | texto | |
| `imageUrl` | texto | Caminho dentro de `assets` |
| `position` | `{ column, row }` | Inteiros dentro da cena |
| `ownerId` | texto ou `null` | Jogador existente; `null` significa controle do mestre |

### Wall

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id` | texto | |
| `from`, `to` | `{ x, y }` | Pontos diferentes, dentro da cena |

### Light

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id`, `name` | texto | |
| `position` | `{ x, y }` | Dentro da cena |
| `brightRadius` | número | Maior ou igual a 0 |
| `dimRadius` | número | Alcance total, maior ou igual a `brightRadius` |
| `isLit` | booleano | |

A tocha da cena de exemplo tem `brightRadius` 4 e `dimRadius` 8. No limite exato vale a faixa mais clara.

## Regras entre entidades

- Remover um jogador apaga as sessões dele e muda para `null` o `ownerId` dos tokens que eram dele.
- Desconectar não altera nenhum dado gravado.
- Trocar a senha de um jogador encerra as sessões dele.

## Cena de exemplo

Criada quando a pasta do mundo está vazia: 20×15 quadrados de 1,5 metro, uma parede vertical no centro com passagem nas duas pontas, uma tocha acesa e dois tokens, um de cada lado da parede. As imagens são próprias do projeto.
