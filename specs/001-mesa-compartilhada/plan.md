# Plano técnico 001: Mesa compartilhada

**Spec**: [spec.md](spec.md)
**Criado em**: 2026-12-22
**Status**: Em revisão
**Documentos**: [modelo de dados](data-model.md), [contratos](contracts.md), [tarefas](tasks.md)

## Resumo

Um servidor Node.js mantém o estado da mesa em memória, valida cada ação e grava em JSON. O navegador recebe por WebSocket uma visão da cena própria de cada participante, já sem os tokens que ele não vê, e desenha o mapa com PixiJS.

A maior incerteza é o desempenho da iluminação. Por isso o protótipo dela é a terceira tarefa, antes das telas.

## Tecnologias

As versões exatas ficam no `package-lock.json`. Cada biblioteca entra na tarefa que a usa pela primeira vez.

| Uso | Escolha | Motivo |
| --- | --- | --- |
| Execução | Node.js 26 LTS | Versão LTS mais recente |
| Linguagem | TypeScript 6, modo estrito | Constituição, princípio VI. O `typescript-eslint` ainda não aceita a versão 7 |
| Lint | ESLint 9 | Os plugins de React e acessibilidade ainda não aceitam a versão 10 |
| HTTP | Fastify 5 | Tipado, com validação e plugins oficiais para WebSocket, cookies e arquivos estáticos |
| WebSocket | `@fastify/websocket` | Protocolo simples, sem camada própria de mensagens |
| Validação | Zod | Uma definição gera o tipo e a verificação em tempo de execução |
| Interface | React 19, Vite 8 e Tailwind CSS 4 | Padrão definido em `.agents/skills/react` |
| Mapa | PixiJS 8, sem `@pixi/react` | O mapa muda a cada quadro, e isso não deve passar pela renderização do React |
| Senhas | `scrypt`, de `node:crypto` | Nativo e assíncrono, sem dependência externa |
| Testes | Vitest 5 e Playwright | Padrão definido em `.agents/rules/tests.md` |

**Alternativas descartadas**

- **Socket.IO:** traz reconexão pronta, mas também um protocolo próprio e recursos que não usamos.
- **SQLite:** a escolha do projeto é JSON. O acesso fica isolado em `data`, para permitir a troca.
- **Visão calculada só no navegador:** obrigaria a enviar os tokens ocultos.

## Estrutura

```text
backend/src/
├── routes/       entryRoutes, setupRoutes, sessionRoutes, playerRoutes
├── sockets/      tableSocket, messageRouter, heartbeat
├── services/     setupService, sessionService, playerService, presenceService,
│                 movementService, tokenService, lightService, viewService
├── data/         worldData, sceneData, sessionData, jsonStore, backupData
└── config/       environment, logger
frontend/src/
├── view/         SetupView, EntryView, TableView
├── components/   PlayerList, PlayerForm, TokenPanel, ConnectionNotice
├── canvas/       MapStage, TokenLayer, DestinationMarker, DarknessLayer
├── hooks/        useSession, usePlayers, useTable
└── services/     sessionService, playerService, tableConnection
packages/
├── shared/       tipos e validação das mensagens
└── geometry/     grid, paredes, luz e visão, em funções puras
```

`packages/geometry` é uma pasta nova. O servidor usa essas funções para decidir o que enviar, e o navegador, para desenhar. Com uma única implementação, as duas partes não divergem.

`packages/system-pf1e` não é criado nesta fatia, que não tem regra de PF1e. O alcance da tocha é um dado da cena de exemplo.

## Decisões de projeto

### Estado e sincronização

- O estado em memória é a fonte da verdade durante a sessão. Cada comando é processado por inteiro antes do próximo, o que garante a ordem de chegada.
- Depois de cada mudança, o servidor recalcula a visão de cada participante e envia apenas para quem teve a visão alterada.
- A mensagem leva a visão completa (tokens visíveis e luzes), e não a diferença. Com poucos tokens ela é pequena, e uma mensagem perdida não deixa ninguém com estado errado.
- Cada participante tem a própria numeração de revisão. Uma numeração global revelaria que algo mudou fora da vista dele.

### Movimento

1. O navegador mostra a marca de destino durante o arraste. O token fica parado.
2. Ao soltar, envia `token.move` com o destino em quadrados.
3. O servidor verifica dono, limites do mapa e paredes, exceto para o mestre.
4. Se aceitar, grava e envia as novas visões. O navegador anima o token até o destino.
5. Se recusar, responde `command.rejected`, e nada se move.

O caminho é a linha reta entre o centro da origem e o do destino. Encostar na ponta de uma parede conta como bloqueio.

A marca de destino só indica bloqueio quando a parede está em área que o jogador vê. Nos demais casos, a recusa mostra apenas "Movimento bloqueado".

### Luz e visão

- **Servidor:** testa 5 pontos de cada token (o centro e um perto de cada canto). O token é visível se algum ponto estiver ao alcance de uma luz acesa e na linha de visão tanto dessa luz quanto de um token do jogador. Os próprios tokens são sempre visíveis.
- **Navegador:** desenha os polígonos de luz em uma textura e os de visão em outra. A área visível é o cruzamento das duas. A textura das luzes só é refeita quando uma luz muda ou o mapa é deslocado ou ampliado, então mover um token recalcula apenas a visão dele.
- **Mestre:** não tem restrição de visão. A escuridão aparece como sombra translúcida.

### Memória

A meta é funcionar com 8 GB, em que o sistema e outros programas já ocupam boa parte. Em vídeo integrado, as texturas também usam a memória comum.

- **Imagem do mapa:** no máximo 8192 pixels de lado. Nesse limite, uma única imagem ocupa cerca de 256 MB depois de aberta.
- **Texturas de luz e visão:** têm o tamanho da tela, e não o do mapa, e podem usar metade da resolução.
- **Imagens de token:** reduzidas a no máximo 512 pixels de lado, e carregadas uma vez mesmo quando vários tokens usam a mesma.
- **Limpeza:** texturas e polígonos são liberados ao trocar de cena ou sair da mesa.
- **Quadros:** o mapa só é redesenhado quando algo muda ou está sendo animado, o que também poupa bateria.

### Acesso

- **Primeiro uso:** o terminal mostra um endereço local com um código de uso único. A senha do mestre só é aceita com esse código e a partir da própria máquina. O código também protege quem usa um túnel, em que toda conexão parece local.
- **Senhas:** a do mestre tem no mínimo 8 caracteres. Todas são guardadas com `scrypt` e sal próprio.
- **Sessão:** identificador aleatório em cookie `HttpOnly` e `SameSite=Strict`. No disco fica apenas o hash dele. A sessão sobrevive ao reinício do servidor.
- **Tentativas:** 5 erros seguidos bloqueiam aquele nome, para aquele endereço, por 1 minuto.
- **WebSocket:** exige sessão válida e recusa conexões vindas de outra origem.
- **Limitação:** sem HTTPS, as senhas trafegam sem criptografia. O README vai orientar o mestre a usar VPN ou um túnel com HTTPS fora da rede local.

### Persistência

- Um mundo por pasta, no caminho definido em `WORLDS_PATH`.
- Gravação em arquivo temporário, seguida de troca de nome, com uma fila por arquivo.
- Mudanças próximas são agrupadas por até 250 ms. Um encerramento normal grava tudo; uma queda de energia pode perder esse intervalo, mas nunca corrompe o arquivo.
- Ao iniciar, o servidor faz um backup e mantém os 10 mais recentes.
- Um arquivo corrompido impede o início, com uma mensagem que aponta o backup. O servidor nunca o sobrescreve.

### Acessibilidade

O mapa em canvas não é lido por leitores de tela. O `TokenPanel` lista os tokens visíveis em botões, com a posição, e permite selecioná-los. As setas movem o token selecionado, e uma região `aria-live` anuncia o resultado. Os testes E2E usam os mesmos elementos.

## Verificação da constituição

| Princípio | Situação | Como |
| --- | --- | --- |
| I. PF1e separado | Atende | Nenhuma regra de PF1e no núcleo; o alcance da luz é dado da cena |
| II. Paridade com o Foundry | Atende | Cadastro de jogadores, mestre livre e visão por token |
| III. Spec antes do código | Atende | Spec aprovada no pull request #2 |
| IV. Servidor é a autoridade | **Exceção parcial** | Ver abaixo |
| V. Testes | Atende | Testes em todas as tarefas; geometria em funções puras |
| VI. Tipagem de ponta a ponta | Atende | Mensagens definidas uma vez em `packages/shared` |
| VII. IA opcional | Não se aplica | Sem IA nesta fatia |
| VIII. Transparência | Atende | Avisos de conexão, movimento bloqueado e cadastro sem senha |

### Exceção ao princípio IV

**O quê:** o navegador do jogador recebe a imagem inteira do mapa e a posição das paredes e luzes, mesmo nas áreas que ele não vê. A interface esconde essas áreas, mas alguém com conhecimento técnico pode encontrá-las. Os tokens ocultos continuam sem ser enviados.

**Por quê:** esconder o mapa exigiria que o servidor recortasse a imagem para cada jogador a cada movimento, o que compromete a meta de 200 ms e aumenta muito a fatia.

**Limite:** a exceção vale só para esta spec. Portas secretas e outros elementos escondidos não podem usá-la: a spec que os criar deve fazer o servidor omiti-los.

**Aprovação:** dada pelo dono do projeto em 2026-12-22.

## Testes

| Nível | O que cobre |
| --- | --- |
| Unidade | Geometria, serviços com dados substituídos, componentes e hooks |
| Integração | Rotas e WebSocket com pasta temporária, acesso negado, gravação interrompida, mensagens sem dados ocultos |
| E2E | Um percurso para cada história da spec, com um navegador por participante |

O SC-004 e o SC-007 são medidos por um comando próprio, na máquina de referência. O GitHub Actions não serve para essa medição.

**Máquina de referência:** 8 GB de memória, processador Intel Core i5 de 8ª geração, vídeo integrado UHD 620, tela 1920×1080 e Chrome atual. A memória foi definida pelo dono do projeto; o processador e o vídeo são uma suposição, típica de notebooks com essa memória.

A medição roda com o servidor e o navegador na mesma máquina, que é a situação do mestre.

### Resultado do protótipo

Medido em 2026-12-22 com `npm run benchmark`, em uma cena de 100×100 quadrados, 20 tochas e 200 paredes, no Windows, com Node.js 24.21.0 e uma NVIDIA GeForce RTX 4060:

| Medida | Resultado | Meta |
| --- | --- | --- |
| Token em movimento | 143,9 quadros por segundo, 95% dos quadros em até 7,0 ms | 60 |
| Token e câmera em movimento | 143,9 quadros por segundo, 95% dos quadros em até 7,0 ms | 60 |
| Aba do navegador | 171 MB | até 1 GB |
| Processo de vídeo do navegador | 91 MB | sem meta |
| Servidor | 62 MB | até 300 MB |

Esta máquina é bem mais forte que a de referência, então o resultado **não comprova** o SC-004 nem o SC-007. No vídeo integrado, a imagem do mapa ocupa a memória comum, e o uso será maior.

**Pendente:** medir em uma máquina com 8 GB de memória e vídeo integrado antes de concluir a T14. O dono do projeto não tem essa máquina e, em 2026-12-23, decidiu seguir com a T11 sem a medição. Ele aceitou o risco de refazer parte do desenho da luz se as metas não forem atingidas.

A meta de 60 quadros por segundo é considerada atingida com média de pelo menos 58 e 95% dos quadros em até 20 ms.

## Riscos

| Risco | Resposta |
| --- | --- |
| A iluminação não atinge 60 quadros por segundo na máquina de referência | Medir na máquina de referência antes de concluir a T14. A resolução das texturas de luz já é metade da tela e fica em um único valor. Se falhar, reduzi-la antes de mudar a tecnologia |
| O uso de memória passa da meta em 8 GB | Medir antes de concluir a T14. Se passar, dividir a imagem do mapa em blocos e carregar só os visíveis |
| Diferença entre a visão do servidor e a do navegador | Mesma geometria nos dois lados, com testes de casos de borda |
| Uma biblioteca não funcionar no Node.js 26 | As da T01 funcionam. Verificar as demais ao instalar. A alternativa é o Node.js 24 LTS |
| Perda de dados em queda de energia | Gravação atômica e backups; perda máxima de 250 ms de mudanças |
