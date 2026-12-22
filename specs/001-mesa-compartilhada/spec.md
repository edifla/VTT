# Spec 001: Mesa compartilhada

**Branch**: definido por issue no Jira
**Criada em**: 2026-12-22
**Status**: Rascunho
**Entrada**: "O GM abre o servidor, um jogador entra pelo navegador e os dois veem um token se mover em um mapa com uma parede e uma luz."

## Objetivo

Entregar a primeira fatia jogável do VTT, do servidor à tela. Ela é pequena de propósito: comprova cedo a sincronização entre participantes e o desempenho da iluminação, dois dos maiores riscos técnicos do projeto.

## Cenários de uso e testes

### História 1 - Entrar na mesma mesa (Prioridade: P1)

O mestre inicia o servidor na própria máquina, abre a mesa no navegador e envia um convite. O jogador abre o convite, informa seu nome e entra na mesma cena.

**Por que esta prioridade**: sem participantes conectados, nada mais pode ser demonstrado.

**Teste independente**: iniciar o servidor, abrir a mesa como mestre em um navegador e entrar pelo convite em outro. Os dois veem a mesma cena e a lista de participantes.

**Cenários de aceite**:

1. **Dado** que o servidor acabou de iniciar, **quando** o mestre abre o endereço de mestre, **então** ele vê a cena de exemplo e um convite para copiar.
2. **Dado** um convite válido, **quando** o jogador informa um nome e confirma, **então** ele entra como jogador e aparece na lista de participantes do mestre.
3. **Dado** um convite inválido, **quando** alguém tenta entrar, **então** o acesso é negado com uma mensagem que orienta a pedir um novo convite ao mestre.
4. **Dado** um jogador com o convite, **quando** ele tenta usar uma ação de mestre, **então** o servidor recusa.

---

### História 2 - Mover um token e todos verem (Prioridade: P1)

O mestre entrega um token ao jogador. O jogador arrasta o token pelo grid, e o mestre vê o movimento. O mestre também pode mover qualquer token.

**Por que esta prioridade**: é a interação central de uma mesa virtual e comprova a sincronização.

**Teste independente**: com mestre e jogador conectados, mover o token em uma tela e conferir a posição na outra.

**Cenários de aceite**:

1. **Dado** um token entregue ao jogador, **quando** ele o solta em outro quadrado livre, **então** o token se encaixa no grid e os dois participantes veem a nova posição.
2. **Dado** um token que não pertence ao jogador, **quando** ele tenta movê-lo, **então** o token não sai do lugar.
3. **Dado** qualquer token, **quando** o mestre o move, **então** os participantes que podem ver o token veem a nova posição.
4. **Dado** um token selecionado, **quando** o participante usa as setas do teclado, **então** o token se move um quadrado por vez, com as mesmas regras.

---

### História 3 - Parede que bloqueia (Prioridade: P2)

A cena tem uma parede. Ela impede a passagem do token do jogador e esconde o que está do outro lado.

**Por que esta prioridade**: parede é a base de visão, luz e exploração, mas depende de tokens em movimento.

**Teste independente**: posicionar um token de cada lado da parede e conferir o que o jogador vê e até onde consegue andar.

**Cenários de aceite**:

1. **Dado** um token do jogador ao lado da parede, **quando** ele tenta atravessá-la, **então** o movimento é recusado e o token continua na posição original.
2. **Dado** um token do mestre atrás da parede, **quando** o jogador olha a cena, **então** ele não vê esse token.
3. **Dado** o mesmo token, **quando** os dados recebidos pelo navegador do jogador são inspecionados, **então** não há nenhuma informação sobre ele.
4. **Dado** que o token do jogador contorna a parede, **quando** passa a ter linha de visão para uma área iluminada, **então** o token que está nela aparece.
5. **Dado** qualquer token, **quando** o mestre o move através da parede, **então** o movimento é aceito.

---

### História 4 - Luz e escuridão (Prioridade: P2)

A cena é escura e tem uma tocha. O jogador enxerga apenas o que está iluminado e na linha de visão do token dele. O mestre enxerga tudo.

**Por que esta prioridade**: a iluminação nativa é um diferencial, e o desempenho dela precisa ser comprovado cedo.

**Teste independente**: acender e apagar a tocha e comparar a tela do mestre com a do jogador.

**Cenários de aceite**:

1. **Dado** a tocha acesa, **quando** o jogador olha a cena, **então** ele vê luz normal até 4 quadrados da tocha e penumbra do 5º ao 8º.
2. **Dado** uma área fora do alcance da luz, **quando** o jogador olha para ela, **então** ela aparece escura e os tokens dentro dela ficam ocultos.
3. **Dado** a parede entre a tocha e uma área, **quando** a cena é exibida, **então** a luz não chega a essa área.
4. **Dado** a tocha acesa, **quando** o mestre a apaga, **então** a cena do jogador escurece e ele continua vendo o próprio token.
5. **Dado** qualquer estado da luz, **quando** o mestre olha a cena, **então** ele vê o mapa inteiro e distingue áreas claras, de penumbra e escuras.

---

### História 5 - Continuar de onde parou (Prioridade: P3)

O mestre encerra o servidor e, ao abri-lo de novo, encontra a cena como deixou. Um jogador que perde a conexão volta sozinho.

**Por que esta prioridade**: evita perda de estado, mas a fatia já pode ser demonstrada sem isso.

**Teste independente**: mover o token, apagar a tocha, reiniciar o servidor e conferir a cena.

**Cenários de aceite**:

1. **Dado** um token movido e a tocha apagada, **quando** o servidor é encerrado e reiniciado, **então** a posição e a tocha estão como antes.
2. **Dado** um jogador conectado, **quando** a conexão cai, **então** ele vê um aviso e não consegue mover tokens até reconectar.
3. **Dado** que a conexão voltou, **quando** o jogador é reconectado, **então** ele mantém nome e token e recebe o estado atual da cena.

### Casos de borda

- **Movimento simultâneo:** se mestre e jogador movem o mesmo token, vale a ordem de chegada ao servidor, e os dois terminam vendo a mesma posição.
- **Fora do mapa:** soltar um token fora dos limites cancela o movimento.
- **Quadrado ocupado:** tokens podem dividir o mesmo quadrado nesta fatia.
- **Nome repetido:** o segundo jogador com o mesmo nome é avisado e escolhe outro.
- **Duas abas do mesmo jogador:** as duas mostram a mesma cena, como um único participante.
- **Jogador sem token:** ele entra, vê a cena escura e um aviso de que o mestre ainda não lhe entregou um token.
- **Tentativa de atravessar parede ainda não vista:** o movimento é recusado sem revelar o que há do outro lado.
- **Encerramento inesperado:** se a máquina do mestre desligar durante uma gravação, a última versão íntegra da cena é preservada.

## Requisitos

### Requisitos funcionais

**Acesso**

- **FR-001**: O sistema DEVE permitir que o mestre inicie a mesa na própria máquina e que os demais entrem apenas com o navegador.
- **FR-002**: O sistema DEVE gerar um convite difícil de adivinhar, separado do acesso de mestre.
- **FR-003**: O acesso de mestre NÃO PODE ser obtido a partir do convite de jogador.
- **FR-004**: O jogador DEVE informar um nome único na mesa, com 1 a 30 caracteres.
- **FR-005**: O mestre DEVE ver quem está conectado.

**Tokens**

- **FR-006**: A cena DEVE exibir um grid quadrado com tokens redondos de um quadrado.
- **FR-007**: O mestre DEVE poder entregar um token a um jogador e retirá-lo.
- **FR-008**: O jogador DEVE mover somente os tokens que recebeu. O mestre DEVE mover todos.
- **FR-009**: Os tokens DEVEM se encaixar no grid e permanecer dentro do mapa.
- **FR-010**: Os tokens DEVEM poder ser movidos por mouse e por teclado.
- **FR-011**: O servidor DEVE validar cada movimento e enviar o resultado aos participantes que podem vê-lo.

**Parede, luz e visão**

- **FR-012**: A parede DEVE bloquear o movimento dos tokens de jogadores, a luz e a linha de visão.
- **FR-013**: A tocha DEVE iluminar 4 quadrados com luz normal e mais 4 com penumbra.
- **FR-014**: O mestre DEVE poder acender e apagar a tocha.
- **FR-015**: O jogador DEVE ver somente as áreas com luz normal ou penumbra que estejam na linha de visão de algum token dele, além dos próprios tokens.
- **FR-016**: O sistema NÃO PODE enviar ao jogador informações sobre tokens que ele não vê.
- **FR-017**: O mestre DEVE ver a cena inteira, com a diferença entre luz normal, penumbra e escuridão.

**Continuidade**

- **FR-018**: O sistema DEVE guardar a posição dos tokens, a quem pertencem e o estado da tocha, e restaurá-los ao reiniciar.
- **FR-019**: O sistema DEVE avisar o participante sobre a perda de conexão e reconectá-lo sozinho, com a mesma identidade.
- **FR-020**: Ações feitas sem conexão DEVEM ser bloqueadas, e não guardadas para depois.

### Entidades principais

- **Mesa**: a sessão aberta pelo mestre. Tem um convite, participantes e uma cena.
- **Participante**: pessoa conectada. Tem nome, papel (mestre ou jogador) e situação da conexão.
- **Cena**: o mapa em jogo. Tem dimensões em quadrados, tokens, paredes e luzes.
- **Token**: peça sobre o mapa. Tem nome, imagem, posição e, opcionalmente, o jogador a quem foi entregue.
- **Parede**: segmento entre dois pontos do mapa.
- **Luz**: ponto do mapa com alcance de luz normal, alcance de penumbra e estado (acesa ou apagada).

## Critérios de sucesso

- **SC-001**: Um jogador com o convite entra na mesa em menos de 30 segundos, sem instalar nada.
- **SC-002**: Em rede local, 95% dos movimentos aparecem para os demais em até 200 ms.
- **SC-003**: Com 1 mestre e 5 jogadores conectados, todos veem o mesmo estado após 100 movimentos seguidos.
- **SC-004**: Uma cena de teste de 100×100 quadrados com 20 luzes se mantém a 60 quadros por segundo em um notebook médio enquanto um token se move.
- **SC-005**: Em nenhum teste o navegador do jogador recebe dados de um token que ele não vê.
- **SC-006**: Após reiniciar o servidor, 100% das posições e o estado da tocha são restaurados.

## Fora desta spec

- Criar ou editar mapas, paredes e luzes. A cena de exemplo já vem pronta.
- Ficha, criador de personagem, retrato em camadas e regras de PF1e.
- Chat, rolagem de dados e turnos de combate.
- Memória das áreas já exploradas (névoa de guerra).
- Visão na penumbra e visão no escuro. Todos os tokens têm visão normal.
- Portas, janelas e outros tipos de parede.
- Medição de distância e contagem de diagonais.
- Senhas, contas de usuário e várias mesas ao mesmo tempo.

## Premissas

- O mestre cuida do acesso pela internet, como abrir uma porta no roteador ou usar uma VPN, do mesmo modo que no Foundry.
- Todos usam uma versão recente de um navegador de computador. Celular e tablet ficam para depois.
- O alcance da tocha segue o PF1e: 6 m de luz normal e mais 6 m de penumbra, com quadrados de 1,5 m.
- A cena de exemplo tem um mapa, uma parede, uma tocha e pelo menos dois tokens.
- O "notebook médio" do SC-004 será definido no plano, com modelo e configuração.

## Decisões a confirmar

| Tema | Proposta nesta spec | Alternativa |
| --- | --- | --- |
| Entrada do jogador | Convite único da mesa, e o jogador escolhe o nome | O mestre cadastra cada jogador antes, como no Foundry |
| Mestre e paredes | O mestre atravessa paredes livremente | O mestre também é bloqueado, com um atalho para ignorar |
| Movimento bloqueado | O token volta à posição original | O token para no último quadrado antes da parede |
