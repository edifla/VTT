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
| `passwordHash` | texto ou `null` | Obrigatório para o mestre; nunca sai do servidor |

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

Criada quando a pasta do mundo está vazia: 20×15 quadrados, uma parede vertical no centro com passagem nas duas pontas, uma tocha acesa e dois tokens, um de cada lado da parede. As imagens são próprias do projeto.
