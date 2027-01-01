# Spec 002: Layout da mesa

**Branch**: definido por issue no Jira
**Criada em**: 2026-12-31
**Status**: Aprovada
**Entrada**: "Layout da mesa na linha do Foundry: mapa na tela inteira, ferramentas à esquerda e painel com abas à direita."
**Documentos**: [desenho aprovado e decisões](design.md), [tarefas](tasks.md)

## Objetivo

Trocar a tela provisória da mesa pelo layout definitivo, com tudo o que a [spec 001](../001-mesa-compartilhada/spec.md) já faz. Cada tela nova passa a ter um lugar certo para se encaixar.

## Cenários de uso e testes

### História 1 - Ver o mapa na tela inteira (Prioridade: P1)

O participante entra na mesa e vê o mapa ocupando a janela toda. Os painéis ficam por cima e podem sair do caminho.

**Por que esta prioridade**: todas as outras partes do layout dependem dela.

**Teste independente**: entrar como mestre e como jogador, recolher o painel, abrir de novo e usar os botões de zoom.

**Cenários de aceite**:

1. **Dado** um participante na mesa, **quando** a tela abre, **então** o mapa ocupa a janela inteira e a página não rola.
2. **Dado** o painel da direita aberto, **quando** o participante o recolhe, **então** só os botões das abas continuam visíveis.
3. **Dado** o painel recolhido, **quando** o participante clica em uma aba, **então** o painel abre nela.
4. **Dado** o painel aberto em uma aba, **quando** o participante clica na mesma aba, **então** o painel recolhe.
5. **Dado** o painel recolhido, **quando** o participante recarrega a página, **então** ele continua recolhido.
6. **Dado** o mapa em qualquer posição, **quando** o participante usa os botões de zoom, **então** pode aproximar, afastar ou ver o mapa inteiro.
7. **Dado** a tocha acesa perto da borda, **quando** o mestre olha a cena, **então** a luz não aparece fora do mapa.

---

### História 2 - Usar o token direto no mapa (Prioridade: P1)

O participante seleciona um token clicando nele. O mestre escolhe quem controla o token pelo botão direito.

**Por que esta prioridade**: substitui a lista de tokens da tela atual, que o dono do projeto rejeitou.

**Teste independente**: selecionar, mover e entregar um token sem usar nenhum painel. Repetir só com o teclado.

**Cenários de aceite**:

1. **Dado** um token que o participante pode mover, **quando** ele clica no token, **então** o token fica selecionado, com destaque visível.
2. **Dado** qualquer token, **quando** o mestre clica nele com o botão direito, **então** abre um menu com o nome do token e a opção "Quem controla".
3. **Dado** esse menu, **quando** o mestre escolhe um jogador ou "Só o mestre", **então** o controle muda na hora, e a escolha atual aparece marcada.
4. **Dado** esse menu, **quando** o mestre pressiona Esc ou clica fora, **então** o menu fecha sem mudar nada.
5. **Dado** um token, **quando** o jogador clica nele com o botão direito, **então** não aparece nenhuma opção de mestre.
6. **Dado** um participante que usa só o teclado, **quando** ele percorre a tela com Tab, **então** alcança cada token que pode mover, seleciona com Enter e move com as setas. O mestre abre o menu com a tecla de menu ou Shift+F10.
7. **Dado** um jogador sem token, **quando** ele entra na mesa, **então** vê sobre o mapa o aviso de que o mestre ainda não lhe entregou um token.

---

### História 3 - Saber quem está na mesa (Prioridade: P2)

Todos veem, no canto da tela, uma lista pequena com o mestre e os jogadores cadastrados, e quem está conectado.

**Por que esta prioridade**: ajuda a mesa a começar, mas não impede o jogo.

**Teste independente**: conectar e desconectar um jogador e conferir a lista nas telas do mestre e de outro jogador.

**Cenários de aceite**:

1. **Dado** um participante na mesa, **quando** ele olha a lista, **então** vê o nome de cada pessoa, a cor dela e se está fora da mesa. O próprio nome aparece com "você".
2. **Dado** outro participante, **quando** ele entra ou sai, **então** a lista muda nas telas de todos.
3. **Dado** um jogador, **quando** os dados recebidos pelo navegador dele são inspecionados, **então** há só nome, cor e conexão dos demais. Não há informação sobre senha.

---

### História 4 - Cadastrar jogadores em uma janela (Prioridade: P2)

O mestre abre o cadastro quando precisa, em uma janela sobre o mapa, e a fecha ao terminar.

**Por que esta prioridade**: o cadastro é usado de vez em quando e hoje ocupa espaço na mesa.

**Teste independente**: abrir a janela, cadastrar, editar e remover um jogador, mover a janela e fechá-la.

**Cenários de aceite**:

1. **Dado** o mestre na mesa, **quando** ele abre "Gerenciar jogadores" pela lista do canto ou pela aba Ajustes, **então** a janela mostra os jogadores e o formulário de novo jogador.
2. **Dado** a janela aberta, **quando** ele a arrasta pelo título, **então** ela se move, e o título nunca sai da tela.
3. **Dado** a janela aberta, **quando** ele pressiona Esc ou o botão de fechar, **então** ela fecha, e o foco volta ao botão que a abriu.
4. **Dado** a janela aberta, **quando** ele usa o mapa, **então** o mapa continua funcionando.
5. **Dado** um jogador, **quando** ele olha a tela, **então** não há nenhum acesso ao cadastro.

As regras de cadastro, os avisos e as confirmações são os da spec 001.

---

### História 5 - Controlar a tocha pela ferramenta Luzes (Prioridade: P2)

O mestre escolhe a ferramenta Luzes e acende ou apaga a tocha em um painel pequeno ao lado.

**Por que esta prioridade**: a função já existe, só muda de lugar.

**Teste independente**: acender e apagar a tocha pela ferramenta e comparar a tela do mestre com a do jogador.

**Cenários de aceite**:

1. **Dado** o mestre, **quando** ele escolhe Luzes, **então** vê cada luz da cena, com o nome e o estado.
2. **Dado** esse painel, **quando** ele muda o estado da tocha, **então** a cena muda para todos, como na spec 001.
3. **Dado** o mestre, **quando** ele volta para Selecionar, **então** o painel de luzes fecha.
4. **Dado** um jogador, **quando** ele olha as ferramentas, **então** Luzes não aparece.

### Casos de borda

- **Conexão perdida:** o aviso aparece sobre o mapa, sem cobrir ferramentas nem abas. As ações que dependem do servidor ficam bloqueadas.
- **Tela pequena:** em 1024 × 640, todos os botões continuam visíveis, sem rolar a página. Painéis e janelas com muito conteúdo rolam por dentro.
- **Muitos jogadores:** a lista do canto rola por dentro e não cobre as ferramentas.
- **Nome longo:** é cortado com reticências, e o nome completo aparece ao passar o mouse.
- **Token removido da vista:** se o token selecionado deixa de ser visível para o jogador, a seleção e o menu dele fecham.
- **Jogador removido:** se o mestre remove um jogador com o menu do token aberto, ele some das opções.

## Requisitos

### Requisitos funcionais

**Estrutura**

- **FR-001**: O mapa DEVE ocupar a janela inteira, com os demais elementos por cima.
- **FR-002**: As ferramentas do mapa DEVEM ficar à esquerda, e as abas do painel, à direita.
- **FR-003**: O painel da direita DEVE poder ser recolhido, e o navegador DEVE lembrar essa escolha.
- **FR-004**: A interface DEVE mostrar somente o que já funciona. Cada ferramenta ou aba nova entra com a spec da funcionalidade dela.
- **FR-005**: Nesta spec, o mestre DEVE ter as ferramentas Selecionar e Luzes, e o jogador, somente Selecionar. Os dois DEVEM ter a aba Ajustes.
- **FR-006**: A aba Ajustes DEVE mostrar quem é o participante e permitir sair da mesa. Para o mestre, DEVE também abrir o cadastro de jogadores.
- **FR-007**: A mesa DEVE ter botões para aproximar, afastar e ver o mapa inteiro.

**Tokens**

- **FR-008**: O participante DEVE selecionar tokens no próprio mapa, por mouse e por teclado.
- **FR-009**: O mestre DEVE definir quem controla um token pelo menu do próprio token.

**Participantes**

- **FR-010**: Todos os participantes DEVEM ver quem está cadastrado e quem está conectado.
- **FR-011**: O servidor DEVE enviar aos jogadores somente nome, cor e conexão dos demais participantes.
- **FR-012**: Cada participante DEVE ter uma cor, igual em todas as telas e mantida depois de reiniciar o servidor. A cor NÃO PODE ser a única forma de identificar alguém.

**Janelas**

- **FR-013**: Uma janela DEVE poder ser movida pelo título e fechada por botão e por Esc, sem bloquear o mapa.

**Aparência e acesso**

- **FR-014**: A aparência DEVE seguir o [desenho aprovado](design.md).
- **FR-015**: Todo botão só com ícone DEVE mostrar o nome ao passar o mouse e ao receber foco, e informá-lo a leitores de tela.
- **FR-016**: Tudo DEVE funcionar só com o teclado, com o foco sempre visível.
- **FR-017**: O contraste DEVE ser de pelo menos 4,5:1 nos textos e de 3:1 em ícones e bordas de campos.
- **FR-018**: A luz e a sombra NÃO PODEM ser desenhadas fora do mapa.
- **FR-019**: A tela do jogador NÃO PODE desenhar paredes que ele não vê.

## Critérios de sucesso

- **SC-001**: Todas as ações de mestre e de jogador da spec 001 continuam possíveis no layout novo.
- **SC-002**: Em 1024 × 640 e em 1440 × 900, nenhum botão fica coberto ou fora da tela.
- **SC-003**: Com o painel recolhido em 1440 × 900, pelo menos 85% da janela mostra o mapa livre.
- **SC-004**: Uma verificação automática de acessibilidade não encontra erros nas telas do mestre e do jogador.
- **SC-005**: As metas de desempenho e memória da spec 001 (SC-004 e SC-007) continuam atendidas.

## Fora desta spec

- Chat e dados, combate, personagens, ficha e cenas. O desenho deles está em [design.md](design.md) e orienta as specs de cada um.
- Ferramentas Medir e Paredes.
- Escolher a própria cor.
- Celular e tablet.
- Telas de entrada e de primeiro uso.

## Premissas

- A cor é atribuída pelo servidor. Se houver mais participantes do que cores, elas se repetem.
- Sem ficha, a aba Personagens não teria utilidade. Por isso ela entra junto com a spec da ficha.
- Os ícones vêm de uma biblioteca com licença livre, registrada no repositório.

## Esclarecimentos

### 2026-12-31

- **Como selecionar um token?** Clicando nele no mapa, e não por uma lista.
- **O jogador vê quem está conectado?** Sim.
- **A ficha está aprovada?** Ainda não. O dono aprovou o layout com a ressalva de que a ficha será redesenhada (VTT-43).

### 2027-01-01

- **O jogador alcança com Tab os tokens que não controla?** Não. O Tab passa só pelos tokens dele. Os demais continuam visíveis no mapa.
- **Em que unidade aparece o alcance da luz?** Em metros, como no desenho.
