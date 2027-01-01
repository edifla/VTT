# Plano técnico 002: Layout da mesa

**Spec**: [spec.md](spec.md)
**Criado em**: 2027-01-01
**Status**: Em revisão
**Documentos**: [desenho aprovado](design.md), [tarefas](tasks.md), [contratos](../001-mesa-compartilhada/contracts.md) e [modelo de dados](../001-mesa-compartilhada/data-model.md) da spec 001

## Resumo

O mapa passa a ocupar a janela, e o React desenha ferramentas, abas, lista e janelas por cima dele. Sobre cada token que o participante pode mover fica um botão HTML transparente, que dá acesso por teclado e leitor de tela.

No servidor, mudam três coisas: cada participante ganha uma cor gravada, a cena passa a guardar quantos metros tem um quadrado, e o aviso de quem está na mesa passa a ir para todos. As regras de movimento, luz e visão não mudam.

O navegador do jogador continua recebendo o mapa inteiro e as paredes, por decisão do dono. Veja [Mapa e paredes](#mapa-e-paredes-exceção-ao-princípio-iv).

## Bibliotecas novas

Cada uma entra na tarefa que a usa pela primeira vez. As versões exatas ficam no `package-lock.json`.

| Uso | Escolha | Licença | Tarefa |
| --- | --- | --- | --- |
| Ícones | `@phosphor-icons/react` 2 | MIT | T03 |
| Letra dos títulos | `@fontsource/alegreya-sans-sc` | SIL OFL 1.1 | T03 |
| Verificação de acessibilidade, só nos testes | `@axe-core/playwright` 4 | MPL 2.0 | T03 |

**Alternativas descartadas**

- **Biblioteca de componentes (React Aria, Radix):** esta spec precisa de só um menu, uma janela e um grupo de abas. Os três são pequenos e ficam em componentes próprios. A escolha será revista se a ficha ou o compêndio precisarem de controles mais complexos.
- **Acessibilidade própria do PixiJS:** também cria elementos sobre o mapa, mas fora do React, e dificulta o menu, o foco e os testes.
- **Lista de tokens escondida, só para leitor de tela:** quem usa teclado e enxerga não veria onde está o foco.

## Dados: a cor de cada participante

- `world.json` guarda em cada participante o campo `color`, com o **nome** da cor, e não o código. Assim, um ajuste de tom não exige mudar os mundos.
- O servidor escolhe a cor no cadastro. O mestre usa sempre `amber`. O jogador recebe a cor menos usada entre as de jogador; no empate, a primeira da lista.
- A cor não muda quando alguém é renomeado ou removido.
- A lista de nomes fica em `packages/shared`, e o tom de cada um, no tema do `frontend`.

| Nome | Tom | Contraste com o painel `#0d171b` |
| --- | --- | --- |
| `amber` (só o mestre) | `#f5bd4f` | 10,6:1 |
| `coral` | `#f08a63` | 7,4:1 |
| `blue` | `#6fb1f2` | 8,0:1 |
| `green` | `#8fcf78` | 9,8:1 |
| `violet` | `#b79af0` | 7,7:1 |
| `pink` | `#f29ac4` | 8,8:1 |
| `teal` | `#4fc9b8` | 9,0:1 |
| `silver` | `#c3ccd1` | 11,2:1 |

O nome da pessoa aparece sempre ao lado da cor. Quem está fora da mesa tem o marcador vazado e o texto "fora".

## Dados: metros por quadrado

- `scene.json` ganha o campo `metersPerSquare`, um número maior que zero. Na cena de exemplo e nas cenas já criadas, vale 1,5.
- A medida é um dado da cena, como no Foundry, e não uma regra no código. Assim, outro sistema de jogo pode usar outra.
- Posições e alcances continuam gravados e calculados em quadrados. A tela só multiplica para mostrar: 8 quadrados aparecem como "12 m", com vírgula decimal quando preciso.

## Mundos já criados

1. `world.json` e `scene.json` passam de `schemaVersion` 1 para 2. `sessions.json` continua na versão 1.
2. A leitura aceita as duas versões. Um arquivo na versão 1 é convertido na memória: as cores são dadas na ordem do cadastro, e a cena recebe 1,5 metro por quadrado.
3. Cada arquivo muda no disco só na próxima gravação normal dele. Antes disso, reiniciar repete a conversão e dá o mesmo resultado.
4. O backup da abertura é feito antes de qualquer gravação, portanto guarda o arquivo original. Os backups antigos continuam válidos, porque passam pela mesma leitura.

A função que escolhe a cor fica em `backend/src/data`, pois a conversão e o cadastro a usam, e `data` não pode importar de `services`.

**Limitação:** uma versão anterior do VTT não abre um mundo já gravado na versão 2. Ela indica o backup, sem alterar nada.

## Contratos

A T02 atualiza os documentos da spec 001 junto com o código.

### `presence.updated`

Passa a ser enviada a todos. Como já acontece com os tokens, há um formato para cada papel:

| Quem recebe | Campos de cada participante |
| --- | --- |
| Jogador | `name`, `color`, `isConnected`, `isMe` |
| Mestre | os mesmos e `id`, usado no menu "Quem controla" e no cadastro |

- `isMe` marca o próprio participante, para mostrar "você".
- Os esquemas são estritos: um campo a mais, como o de senha, impede o envio, e um teste garante isso.
- O mestre vem primeiro. Os jogadores seguem a ordem do cadastro.
- A mensagem traz a lista completa, e não a diferença.
- É enviada ao conectar e quando alguém entra, sai, é cadastrado, renomeado ou removido. Hoje, cadastrar não avisa ninguém, e remover só avisa se o jogador estiver conectado.

### Outras mudanças

- `scene.loaded` passa a levar `metersPerSquare` na cena, para mestre e jogador.
- `GET`, `POST` e `PATCH` de `/api/players`, exclusivas do mestre, passam a devolver também `color`.
- `GET /api/entry` não muda. A tela de entrada precisa saber quem usa senha antes do login, como aprovado na spec 001. Dentro da mesa, o jogador não recebe esse dado.

## Interface

### Estrutura

```text
backend/src/data/       participantColor, schemas/worldFileSchema e sceneFileSchema (versões 1 e 2)
packages/shared/src/    types/ParticipantColor, types/Presence (jogador e mestre)
frontend/src/
├── view/         TableView
├── components/   IconButton, ToolBar, SidePanel, SettingsTab, ZoomControls, TableNotices,
│                 TokenOverlay, TokenMenu, LightsPanel, TableRoster, FloatingWindow
├── canvas/       CameraControl (sai de MapController), recorte em DarknessLayer
├── hooks/        usePanel, useEscape, useWindowPosition, useMenuKeys
├── services/     panelPreference
└── assets/       CREDITS.md
```

`MapController` e `MapStage` têm 97 linhas, e o limite é 100. Por isso a câmera sai para `CameraControl` antes de receber o zoom por botões.

As cores do desenho entram no tema com nomes novos. As atuais continuam, pois as telas de entrada as usam e estão fora desta spec.

### Posição e camadas

- A página tem a altura da janela e não rola. Painéis, lista e janelas rolam por dentro.
- De baixo para cima: mapa, botões dos tokens, ferramentas e painéis, avisos, janela de jogadores, menu do token.
- Botões têm 44 × 44 pixels, e o painel da direita, 320 pixels de largura.
- A ordem do Tab é: ferramentas, mapa, tokens, lista "Na mesa", zoom, abas e painel.

### Câmera e zoom

- "Ver o mapa inteiro" encaixa o mapa na área livre, entre as ferramentas e as abas ou o painel aberto. É também a posição inicial.
- Abrir ou recolher o painel não move o mapa.
- Aproximar e afastar usam o centro da área livre e os limites atuais de zoom.
- **Pelo teclado:** com o foco no mapa, as setas deslocam a câmera. A seta para a direita mostra o que está à direita. Cada toque desloca um décimo da área livre, e segurar a tecla continua o movimento. Assim, dá para centralizar qualquer área e aproximá-la com os botões, mesmo sem token nela.
- O foco decide o que as setas fazem: no mapa, movem a câmera; em um token, nunca movem a câmera.

### Luz só dentro do mapa

Um retângulo do tamanho do mapa recorta a camada de luz e sombra e acompanha a câmera. Vale para qualquer luz, sem mudar os cálculos. Um teste descartável, feito fora do repositório com o código atual, confirmou o resultado no Chromium.

Fora do mapa, o mestre vê a cor de fundo. Na tela do jogador, o fundo é preto, igual à área que ele não vê. Sem isso, o recorte mostraria o contorno do mapa inteiro.

O navegador não desenha paredes à parte: elas fazem parte da imagem do mapa, abaixo da escuridão. Na tela do jogador, nenhuma camada pode passar a desenhá-las fora da área visível.

### Painel recolhido

- A escolha fica no `localStorage` do navegador, na chave `vtt.panel`, com `open` ou `collapsed`. Não vai para o servidor, pois é uma preferência da pessoa naquele aparelho.
- Sem valor guardado, ou com o armazenamento bloqueado, o painel começa aberto e funciona normalmente.

### Mensagens

O rodapé atual deixa de existir, mas as respostas do servidor continuam visíveis:

- **Resultados**, como "Movimento bloqueado": texto curto sobre o mapa, no centro inferior, com `role="status"`. Sai depois de 6 segundos ou quando chega outro.
- **Conexão perdida, endereço recusado, falha do mapa e jogador sem token:** no alto do mapa, entre as ferramentas e as abas. Ficam enquanto a situação durar.
- **Sem conexão:** arrastar e mover tokens, mudar o controle, mudar luzes e salvar cadastro ficam bloqueados. Zoom, painel e câmera continuam.

O desenho aprovado não mostra a mensagem de resultado. Ela foi acrescentada por causa do princípio VIII.

## Acessibilidade

### Tokens

- Uma camada HTML sobre o mapa tem um botão para cada token que o participante pode mover: todos, para o mestre, e só os dele, para o jogador. O nome lido é, por exemplo, "Guerreira, coluna 8, linha 5".
- A camada é vizinha do elemento do mapa, e não filha: ele tem `role="img"`, que esconde dos leitores de tela o que está dentro.
- Os tokens que o jogador vê, mas não controla, têm só o nome escrito embaixo, sem botão. O Tab não passa por eles, por decisão do dono. Por isso, quem usa leitor de tela não é avisado deles.
- A própria camada recebe o foco antes dos tokens, com o nome "Vista do mapa" e um contorno visível. É esse o "foco no mapa" que desloca a câmera. O elemento com `role="img"` não recebe foco. A T03 cria a camada, e a T04 acrescenta os botões dos tokens.
- A camada não recebe o mouse. Clique, arraste e botão direito continuam no mapa, que já sabe qual token está em cada quadrado.
- A camada fica parada sobre a área do mapa. Os botões dentro dela acompanham a câmera com uma única transformação, aplicada no mesmo quadro em que o PixiJS desenha.
- Enter ou Espaço seleciona, com `aria-pressed`. Com o foco em um token, as setas movem o token selecionado. O resultado é anunciado na área de mensagens.
- A camada usa `role="application"`, para que o leitor de tela entregue as setas à mesa. O uso das teclas é descrito nela.
- Se o token que recebe o foco pelo teclado estiver fora da área livre, a câmera vai até ele. A camada usa `overflow: clip`, para o navegador não rolar o mapa por conta própria.
- O nome visível sob cada token fica nessa camada, em tamanho legível em qualquer zoom.
- O token selecionado tem anel amarelo e mais grosso. O foco do teclado tem contorno próprio.

A seleção vale enquanto o token está na visão recebida e o participante pode movê-lo. Se isso deixa de ser verdade, a seleção e o menu fecham.

### Menu do token

- Abre pelo botão direito, pela tecla de menu e por Shift+F10, só para o mestre. Para o jogador, nada é criado na página.
- Usa `role="menu"`, e cada opção é um `menuitemradio` com `aria-checked`. Setas, Home e End percorrem as opções; Enter ou Espaço escolhe.
- As opções são "Só o mestre" e os jogadores de `presence.updated`. Um jogador removido some na hora.
- Depois da escolha, o menu continua aberto, e a marca muda quando o servidor confirma.
- Fecha com Esc, clique fora, Tab ou botão de fechar. Com exceção do clique fora, o foco volta ao token.
- Nunca passa da borda da tela.
- O menu do navegador não aparece sobre o mapa, os tokens e o menu.

### Janela de jogadores

- É um `<dialog>` não modal: não escurece nem bloqueia o mapa.
- Ao abrir, o foco vai para o título. Ao fechar, volta ao botão que a abriu ou, se ele não existir mais, ao botão da aba Ajustes.
- Move-se ao arrastar o título. Pelo teclado, o título recebe foco, e as setas a movem.
- A posição é corrigida durante o arraste e quando a tela muda de tamanho, para o título nunca sair. Ela não é guardada.

### Abas e ferramentas

- As abas são botões com `aria-expanded`, e não `role="tab"`. O padrão de abas exige sempre uma aberta, e aqui todas podem estar recolhidas.
- As ferramentas são botões com `aria-pressed`.
- Todo botão só com ícone usa o componente `IconButton`, que obriga a informar o nome e o mostra ao passar o mouse e ao receber foco.

### Tecla Esc

Cada toque fecha uma coisa só, nesta ordem: arraste em andamento, menu, janela.

## Ícones e licenças

- Cada ícone é importado do próprio arquivo, e só os usados vão para o navegador.
- `frontend/src/assets/CREDITS.md` registra Phosphor Icons, com o texto da licença MIT, e as duas famílias Alegreya. O README ganha a linha correspondente.

## Mapa e paredes: exceção ao princípio IV

Hoje o navegador do jogador recebe a imagem inteira do mapa e a posição de todas as paredes e luzes. A tela esconde o que ele não vê, mas alguém com conhecimento técnico pode encontrar. Os tokens ocultos **não** são enviados.

Isso contraria o princípio IV. A exceção da spec 001 valia só para ela, e por isso o dono decidiu de novo, entre três opções:

| Opção | O que o jogador ainda pode descobrir | Custo |
| --- | --- | --- |
| **A. Manter e renovar a exceção (escolhida)** | O mapa inteiro, as paredes e as luzes | Nenhum trabalho a mais |
| **B. Deixar de enviar só as paredes** | O mapa inteiro, onde as paredes costumam estar desenhadas | 1 a 2 tarefas a mais. O servidor calcula e envia a área visível de cada jogador a cada mudança. O contrato e o desenho da luz mudam |
| **C. Enviar só o pedaço do mapa que ele vê** | Nada que esteja fora da vista | 3 a 5 tarefas a mais, antes do layout. O servidor recorta a imagem para cada jogador a cada movimento, com uma biblioteca de imagens. Usa mais processador e memória, e a meta de 200 ms teria de ser medida de novo |

O número de tarefas é uma estimativa.

**Por que a A:** esta spec muda a tela, e não o que o servidor envia. A opção B custa trabalho e protege pouco, porque a imagem revela as paredes. A opção C resolve, mas merece uma spec própria.

**Limites da exceção:**

- Vale só para a spec 002.
- Portas secretas e outros elementos escondidos não podem usá-la. O servidor deve omiti-los.
- A spec da ferramenta Paredes deve tratar o assunto de novo, antes de o mestre poder criar mapas com segredos.

**Aprovação:** opção A, escolhida pelo dono do projeto em 2027-01-01. A regra de revisão em `.agents/rules/code-review.md` passa a citar também a spec 002.

## Verificação da constituição

| Princípio | Situação | Como |
| --- | --- | --- |
| I. PF1e separado | Atende | Nenhuma regra de PF1e. A medida do quadrado em metros é um dado da cena |
| II. Paridade com o Foundry | Atende | Mesma organização da tela. O jogador só seleciona os tokens dele, e o mestre, qualquer um. A medida do quadrado fica na cena |
| III. Spec antes do código | Atende | Spec aprovada no pull request #26. Este pull request a atualiza com duas respostas do dono |
| IV. Servidor é a autoridade | **Exceção parcial** | O servidor valida toda ação e omite id e senha dos demais. O mapa, as paredes e as luzes são a [exceção aprovada](#mapa-e-paredes-exceção-ao-princípio-iv) |
| V. Testes | Atende | Testes em todas as tarefas, com cobertura mínima de 80% |
| VI. Tipagem de ponta a ponta | Atende | Cor e presença definidas uma vez em `packages/shared` |
| VII. IA opcional | Não se aplica | Sem IA nesta spec |
| VIII. Transparência | Atende | Avisos de conexão, de jogador sem token e de ação recusada sobre o mapa |

## Testes

| Nível | O que cobre |
| --- | --- |
| Unidade | Escolha da cor, conversão do mundo e da cena, alcance em metros, câmera e área livre, setas no mapa e no token, limites da janela, teclas do menu, preferência do painel com armazenamento bloqueado |
| Integração | Mundo, cena e backup na versão 1, presença para mestre e jogador, nenhum dado de senha ou `id` para o jogador, mesa com conexão perdida |
| E2E | Um percurso para cada história da spec, só com mouse e só com teclado, e a cor da tela fora do mapa. Na T03, só com teclado: chegar ao mapa com Tab, deslocar até uma área sem token e aproximá-la |

- **SC-002:** em 1024 × 640 e 1440 × 900, com o painel aberto e recolhido, o centro de cada botão deve responder ao clique no próprio botão.
- **SC-003:** mede a parte da janela sem nada por cima do mapa. Com mestre e 4 jogadores, as peças do desenho cobrem cerca de 4%.
- **SC-004:** o axe roda em cada tarefa de tela, com menu, janela e painéis abertos. Ele não avalia o que está dentro do canvas, então a T07 inclui uma conferência com leitor de tela, feita por uma pessoa.
- **SC-005:** `npm run benchmark` antes e depois, na mesma máquina. A medição em 8 GB com vídeo integrado já estava pendente na spec 001 e continua, pois o dono não tem essa máquina.
- Os testes atuais usam a lista de tokens e o tamanho antigo do mapa. Cada tarefa troca os que dependem do que ela retira. O teste de mesa cheia usa telas de 320 × 480, abaixo do mínimo desta spec, e a T03 as ajusta.

## Decisões do dono sobre a spec

Dadas em 2027-01-01:

1. **Token que o jogador não controla:** o Tab não chega até ele. O cenário 6 da história 2 foi atualizado.
2. **Alcance da luz:** aparece em metros, como no desenho.
3. **85% de mapa livre (SC-003):** conta a área sem botões nem painéis por cima, mesmo que o mapa não a preencha.

## Ajustes propostos nas tarefas

O Jira só muda depois da aprovação do dono. O [tasks.md](tasks.md) deste pull request já traz as novas dependências da T04 e da T05.

| Tarefa | Ajuste |
| --- | --- |
| T02, VTT-37 | Incluir: a cena guarda os metros por quadrado, também nas já criadas; o cadastro devolve a cor ao mestre; e um backup antigo continua utilizável. Como altera documentos da spec 001, o merge precisa da aprovação do dono |
| T03, VTT-38 | Incluir: deslocar o mapa pelo teclado (com teste E2E), respostas do servidor visíveis sobre o mapa, licenças registradas, axe nos testes e telas de entrada sem mudança. Acrescentar FR-016 e FR-017 |
| T04, VTT-39 | Passar a depender também da T02, de onde vêm os nomes e as cores do menu. Trocar o critério do Tab: alcança só os tokens que o participante pode mover. Incluir o nome sob o token e o bloqueio sem conexão. Acrescentar FR-014 |
| T05, VTT-40 | Passar a depender também da T02, de onde vem a medida do quadrado. Incluir: alcance em metros e bloqueio sem conexão. Acrescentar FR-014 |
| T06, VTT-41 | Incluir: mover a janela pelo teclado e nome longo com reticências. Acrescentar FR-011, FR-014, FR-015 e FR-016 |
| T07, VTT-42 | Trocar o critério de desempenho por: comparar antes e depois na mesma máquina e registrar a pendência da máquina de 8 GB. Incluir a conferência com leitor de tela |

O painel provisório da T03 é uma segunda aba, para mestre e jogador. T04, T05 e T06 retiram cada uma a sua parte, e a última a entrar remove a aba.

## Riscos

| Risco | Resposta |
| --- | --- |
| Os botões dos tokens atrasarem em relação ao mapa | Mover os dois no mesmo quadro. Se ainda houver atraso, esconder os nomes durante o arraste da câmera |
| O mapa na janela inteira reduzir os quadros por segundo | As texturas de luz crescem com a tela. Medir na T03, e não só na T07. A resolução delas é um único valor e pode ser reduzida |
| O leitor de tela não entregar as setas | Uma pessoa confere com um leitor real já na T04, antes do fim da spec |
| A conversão do mundo ou da cena falhar | Backup antes da gravação e testes com arquivos da versão 1 |
