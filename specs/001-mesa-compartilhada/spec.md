# Spec 001: Mesa compartilhada

**Branch**: definido por issue no Jira
**Criada em**: 2026-12-22
**Status**: Aprovada
**Entrada**: "O GM abre o servidor, um jogador entra pelo navegador e os dois veem um token se mover em um mapa com uma parede e uma luz."

## Objetivo

Entregar a primeira fatia jogável do VTT, do servidor à tela. Ela é pequena de propósito: comprova cedo a sincronização entre participantes e o desempenho da iluminação, dois dos maiores riscos técnicos do projeto.

## Cenários de uso e testes

### História 1 - Entrar na mesma mesa (Prioridade: P1)

O mestre inicia o servidor na própria máquina, define sua senha e cadastra cada jogador. O jogador abre o endereço da mesa, escolhe seu nome na lista e entra na mesma cena.

**Por que esta prioridade**: sem participantes conectados, nada mais pode ser demonstrado.

**Teste independente**: iniciar o servidor, cadastrar um jogador como mestre e entrar como esse jogador em outro navegador. Os dois veem a mesma cena, e o mestre vê o jogador conectado.

**Cenários de aceite**:

1. **Dado** um servidor iniciado pela primeira vez, **quando** o mestre o abre na própria máquina, **então** ele precisa definir uma senha de mestre antes de continuar.
2. **Dado** o mestre na mesa, **quando** ele cadastra um jogador com nome e senha opcional, **então** o nome aparece na lista da tela de entrada.
3. **Dado** um jogador cadastrado, **quando** ele escolhe seu nome e informa a senha correta, se houver, **então** entra como jogador, e o mestre o vê conectado.
4. **Dado** uma senha incorreta, **quando** alguém tenta entrar, **então** o acesso é negado com uma mensagem clara.
5. **Dado** uma pessoa sem cadastro, **quando** ela abre o endereço da mesa, **então** não consegue entrar e é orientada a pedir o cadastro ao mestre.
6. **Dado** um jogador conectado, **quando** ele tenta usar uma ação de mestre, **então** o servidor recusa.
7. **Dado** um jogador conectado, **quando** o mestre remove o cadastro dele, **então** ele é desconectado, e seus tokens continuam no mapa, sob controle do mestre.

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

1. **Dado** um token do jogador ao lado da parede, **quando** ele arrasta para um destino do outro lado, **então** o destino é marcado como bloqueado e o token não sai do lugar.
2. **Dado** um token do mestre atrás da parede, **quando** o jogador olha a cena, **então** ele não vê esse token.
3. **Dado** o mesmo token, **quando** os dados recebidos pelo navegador do jogador são inspecionados, **então** não há nenhuma informação sobre ele.
4. **Dado** que o token do jogador contorna a parede, **quando** passa a ter linha de visão para uma área iluminada, **então** o token que está nela aparece.
5. **Dado** o mesmo token, **quando** o jogador usa a seta na direção da parede, **então** o token não se move.
6. **Dado** um movimento bloqueado, **quando** ele é tentado, **então** nenhum outro participante vê o token se mexer.
7. **Dado** qualquer token, **quando** o mestre o move através da parede, **então** o movimento é aceito.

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
4. **Dado** um jogador que saiu da mesa, **quando** os demais olham a cena, **então** o token dele continua no mapa, na mesma posição, e o mestre pode movê-lo.
5. **Dado** esse jogador ausente, **quando** ele entra de novo, **então** controla o mesmo token, na posição em que o token estiver.

### Casos de borda

- **Movimento simultâneo:** se mestre e jogador movem o mesmo token, vale a ordem de chegada ao servidor, e os dois terminam vendo a mesma posição.
- **Fora do mapa:** soltar um token fora dos limites cancela o movimento.
- **Quadrado ocupado:** tokens podem dividir o mesmo quadrado nesta fatia.
- **Nome repetido:** o mestre não consegue cadastrar dois jogadores com o mesmo nome.
- **Jogador já conectado:** o nome aparece como em uso e não pode ser escolhido em outro navegador.
- **Duas abas no mesmo navegador:** as duas mostram a mesma cena, como um único participante.
- **Jogador sem senha:** o mestre é avisado, no cadastro, de que qualquer pessoa com o endereço pode entrar com aquele nome.
- **Jogador sem token:** ele entra, vê a cena escura e um aviso de que o mestre ainda não lhe entregou um token.
- **Parede ainda não vista:** o token não se move, e a interface não revela o que há do outro lado.
- **Encerramento inesperado:** se a máquina do mestre desligar durante uma gravação, a última versão íntegra da cena é preservada.

## Requisitos

### Requisitos funcionais

**Acesso**

- **FR-001**: O sistema DEVE permitir que o mestre inicie a mesa na própria máquina e que os demais entrem apenas com o navegador.
- **FR-002**: O mestre DEVE poder cadastrar, renomear e remover jogadores, cada um com nome único de 1 a 30 caracteres e senha opcional.
- **FR-003**: O acesso de mestre DEVE exigir senha, definida no primeiro uso e apenas a partir da máquina do servidor.
- **FR-004**: Somente jogadores cadastrados DEVEM conseguir entrar, escolhendo o próprio nome e informando a senha, se houver.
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

- **FR-018**: O sistema DEVE guardar os jogadores cadastrados, a posição dos tokens, a quem pertencem e o estado da tocha, e restaurá-los ao reiniciar.
- **FR-019**: O sistema DEVE avisar o participante sobre a perda de conexão e reconectá-lo sozinho, com a mesma identidade.
- **FR-020**: Ações feitas sem conexão DEVEM ser bloqueadas, e não guardadas para depois.

**Complementos**

- **FR-021**: As senhas NÃO PODEM ser guardadas em formato legível, e tentativas repetidas de entrada DEVEM ser limitadas.
- **FR-022**: Um movimento bloqueado NÃO PODE deslocar o token em nenhuma tela. Durante o arraste, apenas uma marca de destino acompanha o cursor, e o token só se move depois de o servidor aceitar.
- **FR-023**: O mestre DEVE poder mover tokens através de paredes, sem atalho nem confirmação.
- **FR-024**: Os tokens DEVEM permanecer no mapa, na mesma posição e com o mesmo dono, enquanto o jogador estiver desconectado. As regras de visão continuam valendo para eles.

### Entidades principais

- **Mesa**: a sessão aberta pelo mestre. Tem participantes cadastrados e uma cena.
- **Participante**: pessoa cadastrada. Tem nome, senha (opcional para jogadores), papel (mestre ou jogador) e situação da conexão.
- **Cena**: o mapa em jogo. Tem dimensões em quadrados, tokens, paredes e luzes.
- **Token**: peça sobre o mapa. Tem nome, imagem, posição e, opcionalmente, o jogador a quem foi entregue.
- **Parede**: segmento entre dois pontos do mapa.
- **Luz**: ponto do mapa com alcance de luz normal, alcance de penumbra e estado (acesa ou apagada).

## Critérios de sucesso

- **SC-001**: Um jogador cadastrado entra na mesa em menos de 30 segundos, sem instalar nada.
- **SC-002**: Em rede local, 95% dos movimentos aparecem para os demais em até 200 ms.
- **SC-003**: Com 1 mestre e 5 jogadores conectados, todos veem o mesmo estado após 100 movimentos seguidos.
- **SC-004**: Uma cena de teste de 100×100 quadrados com 20 luzes se mantém a 60 quadros por segundo em um notebook com 8 GB de memória enquanto um token se move.
- **SC-005**: Em nenhum teste o navegador do jogador recebe dados de um token que ele não vê.
- **SC-006**: Após reiniciar o servidor, 100% das posições e o estado da tocha são restaurados.
- **SC-007**: Na mesma cena de teste, após 30 minutos de uso, a aba do navegador ocupa até 1 GB de memória e o servidor até 300 MB, sem crescimento contínuo.

## Fora desta spec

- Criar ou editar mapas, paredes e luzes. A cena de exemplo já vem pronta.
- Ficha, criador de personagem, retrato em camadas e regras de PF1e.
- Chat, rolagem de dados e turnos de combate.
- Memória das áreas já exploradas (névoa de guerra).
- Visão na penumbra e visão no escuro. Todos os tokens têm visão normal.
- Portas, janelas e outros tipos de parede.
- Medição de distância e contagem de diagonais.
- Recuperação de senha, papéis além de mestre e jogador e várias mesas ao mesmo tempo.

## Premissas

- O mestre cuida do acesso pela internet, como abrir uma porta no roteador ou usar uma VPN, do mesmo modo que no Foundry.
- Todos usam uma versão recente de um navegador de computador. Celular e tablet ficam para depois.
- O alcance da tocha segue o PF1e: 6 m de luz normal e mais 6 m de penumbra, com quadrados de 1,5 m.
- A cena de exemplo tem um mapa, uma parede, uma tocha e pelo menos dois tokens.
- O VTT deve funcionar em máquinas com 8 GB de memória, inclusive a do mestre, que roda o servidor e o navegador ao mesmo tempo. O modelo de referência está no plano.

## Esclarecimentos

### 2026-12-22

- **Como o jogador entra?** O mestre cadastra cada jogador antes, como no Foundry.
- **O mestre atravessa paredes?** Sim, livremente.
- **O que acontece quando a parede bloqueia o token?** O movimento não acontece: o token nem sai do lugar.
- **O que acontece com o token de um jogador offline?** Permanece no mapa, e o mestre pode movê-lo.
- **Qual é a máquina mínima?** Um computador com 8 GB de memória, tanto para jogadores quanto para o mestre.
- **O navegador do jogador pode receber o mapa inteiro?** Sim, somente nesta fatia, conforme a exceção registrada no plano.
