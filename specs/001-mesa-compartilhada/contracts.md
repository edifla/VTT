# Contratos 001: Mesa compartilhada

Definidos uma única vez em `packages/shared`. O servidor valida toda entrada, e o navegador valida o que recebe.

## HTTP

| Rota | Quem usa | Entrada | Resposta |
| --- | --- | --- | --- |
| `GET /api/entry` | Qualquer pessoa | | `{ needsSetup, participants: [{ id, name, role, requiresPassword, isInUse }] }` |
| `POST /api/setup` | Máquina do servidor | `{ code, password }` | `204`, com a sessão do mestre |
| `POST /api/session` | Qualquer pessoa | `{ participantId, password? }` | `200` com `{ id, name, role }` |
| `GET /api/session` | Participante | | `200` com `{ id, name, role }` |
| `DELETE /api/session` | Participante | | `204` |
| `GET /api/players` | Mestre | | `200` com `[{ id, name, color, hasPassword, isConnected }]` |
| `POST /api/players` | Mestre | `{ name, password? }` | `201` com o jogador |
| `PATCH /api/players/:id` | Mestre | `{ name?, password? }` | `200` com o jogador |
| `DELETE /api/players/:id` | Mestre | | `204` |
| `GET /world-assets/*` | Participante | | `200` com a imagem, ou `401 NOT_AUTHENTICATED` sem sessão |

Em `PATCH`, `password: null` remove a senha, e a ausência do campo a mantém.

### Erros

Formato: `{ "code": "NAME_TAKEN" }`. O texto exibido fica no navegador.

| Código | Status | Situação |
| --- | --- | --- |
| `INVALID_INPUT` | 400 | Dados fora do formato |
| `INVALID_CREDENTIALS` | 401 | Senha incorreta ou participante inexistente |
| `NOT_AUTHENTICATED` | 401 | Sem sessão válida |
| `FORBIDDEN` | 403 | Ação exclusiva do mestre |
| `SETUP_NOT_ALLOWED` | 403 | Código inválido, outra máquina ou senha do mestre já definida |
| `PLAYER_NOT_FOUND` | 404 | Jogador inexistente |
| `NAME_TAKEN` | 409 | Nome já cadastrado |
| `PLAYER_IN_USE` | 409 | Jogador conectado em outro navegador |
| `TOO_MANY_ATTEMPTS` | 429 | Tentativas esgotadas; inclui `retryAfterSeconds` |

## WebSocket

Endereço: `/api/table`, autenticado pelo cookie de sessão. Cada mensagem é um JSON com `type`. Mensagens acima de 16 KB encerram a conexão.

### Do navegador para o servidor

| Tipo | Quem usa | Campos |
| --- | --- | --- |
| `token.move` | Dono ou mestre | `commandId`, `tokenId`, `position: { column, row }` |
| `token.assign` | Mestre | `commandId`, `tokenId`, `ownerId` (ou `null`) |
| `light.toggle` | Mestre | `commandId`, `lightId`, `isLit` |

### Do servidor para o navegador

| Tipo | Quando | Campos |
| --- | --- | --- |
| `scene.loaded` | Ao conectar | `scene: { id, name, columns, rows, metersPerSquare, backgroundUrl, walls }` |
| `view.updated` | Ao conectar e quando a visão do participante muda | `revision`, `tokens`, `lights` |
| `presence.updated` | Ao conectar e quando alguém entra, sai, é cadastrado, renomeado ou removido | `participants: [{ name, color, isConnected, isMe }]` |
| `command.accepted` | Comando aplicado | `commandId` |
| `command.rejected` | Comando recusado | `commandId`, `reason` |

`view.updated` traz a visão completa. O navegador substitui a anterior e ignora uma revisão menor que a atual. Ao reconectar, a numeração recomeça.

Para o jogador, cada token leva `id`, `name`, `imageUrl`, `position` e `isMine`. O mestre recebe também `ownerId`.

`presence.updated` vai para todos e traz a lista completa: o mestre primeiro e os jogadores na ordem do cadastro. `isMe` marca quem recebe a mensagem. O mestre recebe também o `id` de cada participante. O jogador recebe só os quatro campos da tabela, sem `id` e sem nenhuma informação sobre senha.

### Motivos de recusa

| Motivo | Situação |
| --- | --- |
| `INVALID_MESSAGE` | Mensagem fora do formato |
| `FORBIDDEN` | O participante não pode fazer a ação |
| `NOT_AVAILABLE` | O item não existe ou o participante não pode vê-lo |
| `OUT_OF_BOUNDS` | Destino fora do mapa |
| `BLOCKED` | Há uma parede no caminho |

`NOT_AVAILABLE` é igual nos dois casos de propósito: respostas diferentes revelariam a existência de um token oculto.

### Encerramento da conexão

| Código | Situação | O que o navegador faz |
| --- | --- | --- |
| 1001 | Servidor sendo encerrado | Tenta reconectar |
| 4401 | Sessão inválida ou jogador removido | Volta à tela de entrada |
| 4403 | Origem não permitida | Mostra o erro |

O servidor verifica cada conexão a cada 10 segundos e a encerra após duas verificações sem resposta. O navegador tenta reconectar com espera crescente, de 1 a 10 segundos.
