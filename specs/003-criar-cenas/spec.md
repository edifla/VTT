# Spec 003: Criar cenas

**Branch**: definido por issue no Jira
**Criada em**: 2027-01-01
**Status**: Em revisão. As [escolhas do dono](#escolhas-do-dono) ainda não foram feitas
**Entrada**: "Os mapas devem funcionar como no Foundry, com o envio da imagem e do JSON."

## Objetivo

Permitir que o mestre jogue nos próprios mapas. Hoje a mesa só tem a cena de exemplo. Com esta spec, ele envia o arquivo que o programa de mapas gerou, confere o resultado e leva os jogadores para a cena nova.

Os mapas do mestre têm segredos. Por isso a spec também define o que o navegador do jogador pode receber.

**Como ler:** tudo o que depende de uma escolha do dono aparece com o número dela, como (E1). O texto segue a recomendação, mas **nada disso está decidido**. Se a escolha for outra, o trecho muda.

## Escolhas do dono

| Nº | Assunto | Recomendação (a confirmar) |
| --- | --- | --- |
| E1 | O que o jogador recebe do mapa, das paredes e dos itens escondidos | Só o que ele vê |
| E2 | Formatos aceitos | Universal VTT e imagem agora; JSON do Foundry depois |
| E3 | Portas e janelas do arquivo | Entram como parede fechada, guardadas como porta ou janela |
| E4 | Limites da imagem | PNG, JPEG e WebP, até 100 MB e 8192 pixels de lado |
| E5 | Mapas de região, sem grid | Mapa aberto: todos veem tudo |
| E6 | Troca entre cenas | O mestre prepara uma cena enquanto os jogadores estão em outra |
| E7 | Tokens dos jogadores na troca | Vão junto com os jogadores |
| E8 | Claridade da cena | Escura se a cena receber luzes do arquivo, clara se não receber |
| E9 | Luzes do arquivo | Metade do alcance com luz normal e metade com penumbra, sem cor |

Os números de tarefas abaixo são estimativas.

### E1. O que o jogador pode receber

**Obrigatória.** A exceção ao princípio IV da constituição, aprovada para as specs 001 e 002, não vale aqui. Alguém com conhecimento técnico consegue ver tudo o que o navegador recebe, mesmo que a tela esconda.

| Opção | O que o jogador ainda pode descobrir | O que muda |
| --- | --- | --- |
| A. Mapa inteiro, paredes e luzes, como hoje | A planta toda, as salas secretas desenhadas e a posição das paredes e luzes | Nenhum trabalho a mais. Exige uma nova exceção ao princípio IV |
| B. Mapa inteiro, sem paredes nem luzes | A planta toda, com as paredes que estiverem desenhadas | 1 a 2 tarefas a mais. Também exige exceção, porque a imagem mostra quase tudo |
| **C. Só o que ele vê (recomendada, a confirmar)** | O tamanho do mapa e o que ele já viu | 3 a 5 tarefas a mais. O servidor trabalha mais a cada movimento, e a meta de 200 ms precisa ser medida de novo. Atende ao princípio IV sem exceção |

**Por que a C:** com mapas próprios, a imagem passa a conter segredos de verdade, como a sala do chefe ou a passagem escondida. Nas opções A e B, basta abrir a imagem no navegador para ver todos.

Com a C, o jogador recebe:

| Item | O que o jogador recebe |
| --- | --- |
| Imagem | Só as partes que algum token dele vê naquele momento |
| Paredes e objetos que bloqueiam a visão | Nada além do contorno da área que ele vê |
| Luzes | Só a claridade da área que ele vê, sem lista, nome, posição ou alcance |
| Portas e janelas | Nada que as diferencie de uma parede |
| Tokens | Só os que ele vê, como na spec 001 |
| Tamanho e grid | O tamanho do mapa em quadrados e a medida do quadrado |
| Outras cenas | Nada, nem o nome, a miniatura ou a quantidade |
| Nome da cena | Nada, pois pode ser uma revelação, como "Covil do dragão" |
| Itens ignorados na importação | Nada |

**Em qualquer opção**, ficam só com o mestre: tokens que o jogador não vê, a indicação de que algo é porta, janela ou passagem secreta, os itens ignorados, o nome da cena e as outras cenas. Nas opções A e B, uma porta iria ao jogador como parede comum.

**Limites de qualquer opção:**

- O VTT não sabe o que está desenhado. Se a imagem mostra uma porta secreta, o jogador a vê quando chega perto.
- O que o jogador já viu não pode ser recolhido. Ele pode ter feito uma captura de tela.
- Em um mapa aberto (E5), o mestre decide mostrar tudo, e por isso o navegador recebe tudo.
- Em uma cena com grid, clara e sem paredes (E8), nada bloqueia a visão. O jogador com token nela vê o mapa inteiro, com as salas secretas desenhadas, mesmo na opção C. Isso acontece com todo mapa criado só com a imagem, enquanto a cena for clara. O mestre é avisado antes.

### E2. Formatos aceitos

| Opção | O que muda |
| --- | --- |
| **A. Universal VTT e imagem agora; JSON do Foundry em outra spec (recomendada, a confirmar)** | Atende aos três programas do dono. Quem só tem a cena no Foundry ainda não consegue trazê-la |
| B. Universal VTT, imagem e JSON do Foundry agora | Traz também cenas prontas do Foundry. 2 a 3 tarefas a mais, e manutenção quando o Foundry mudar o formato |
| C. Só o JSON do Foundry e a imagem | Não atende bem ao Dungeondraft, que não exporta para esse formato por conta própria |

**Por que a A:** o Universal VTT é um arquivo só, com imagem e dados juntos, e sai do Dungeondraft e do Dungeon Alchemist. O JSON do Foundry mudou da versão 13 para a 14, e o arquivo sozinho pode não trazer a imagem.

As extensões `.dd2vtt`, `.uvtt` e `.df2vtt` são o mesmo formato, e as três são aceitas.

### E3. Portas e janelas

O VTT ainda não tem portas nem janelas. O Universal VTT também não separa bem as duas: ele só diz se a passagem está "fechada", e cada programa interpreta isso de um jeito.

| Opção | O que muda |
| --- | --- |
| **A. Entram como parede fechada e ficam guardadas como porta ou janela (recomendada, a confirmar)** | Nada é revelado por engano. O mestre precisa mover o token do jogador para passar por uma porta. Quando as portas existirem, a cena não precisa ser importada de novo |
| B. Viram abertura na parede | O jogador passa sozinho, mas vê o que há em todas as salas pelas portas |
| C. Criar portas que abrem e fecham nesta spec | O mapa fica completo já na primeira entrega. 2 a 3 tarefas a mais, e a spec passa a tratar de trancas e portas secretas |

**Por que a A:** é a única que não aumenta a spec nem revela salas. Ela deixa o jogo mais trabalhoso em mapas com muitas portas. Por isso a spec de portas deve ser a próxima do mapa.

### E4. Limites da imagem

O limite de 8192 pixels de lado já vale desde o plano da spec 001, por causa dos computadores com 8 GB de memória. Ele afeta o Dungeondraft: no padrão de 256 pixels por quadrado, cabem só 32 quadrados de lado. Com 100 pixels por quadrado, cabem 81.

**Imagem maior que 8192 pixels**

| Opção | O que muda |
| --- | --- |
| **A. Recusar e dizer como exportar de novo (recomendada, a confirmar)** | O mestre exporta outra vez, com o valor que a mensagem indica. Nada muda na imagem sem ele saber |
| B. Reduzir sozinho e avisar | Menos um passo. A imagem perde detalhe, e abrir uma imagem muito grande pode travar um computador com 8 GB |

**Tamanho do arquivo**

| Opção | O que muda |
| --- | --- |
| **A. Até 100 MB, com aviso a partir de 20 MB (recomendada, a confirmar)** | Aceita a maioria dos mapas em PNG. O mestre sabe que um arquivo grande ocupa mais disco e pode demorar para abrir |
| B. Até 50 MB | Mais leve, mas recusa alguns mapas grandes em PNG |

**Formatos:** PNG, JPEG e WebP, **a confirmar**. Vídeo, GIF, SVG, AVIF e PDF são recusados. Aceitar vídeo permitiria mapas animados, que o README deixa para depois da v1.

### E5. Mapas de região, sem grid

Um mapa do Wonderdraft mostra um continente ou uma cidade. Nele não faz sentido esconder o que está longe do token.

| Opção | O que muda |
| --- | --- |
| **A. Mapa aberto (recomendada, a confirmar)** | Todos veem a imagem inteira e todos os tokens dela, sem escuridão e sem linhas de grid. Os tokens se encaixam em quadrados invisíveis, e o mestre escolhe o tamanho deles |
| B. Mapa aberto com token em qualquer ponto | Igual ao Foundry. 1 a 2 tarefas a mais, porque hoje todo token ocupa um quadrado |
| C. Não aceitar mapa sem grid | O Wonderdraft fica quase sem uso |

### E6. Troca entre cenas

| Opção | O que muda |
| --- | --- |
| A. Uma cena para todos | Mais simples. Ao abrir uma cena para preparar, o mestre leva todos junto |
| **B. Cena em jogo e cena aberta pelo mestre (recomendada, a confirmar)** | Como no Foundry. O mestre prepara uma cena enquanto os jogadores continuam em outra, e só um botão próprio leva todos |
| C. Jogadores em cenas diferentes | Serve a um grupo dividido. 2 a 3 tarefas a mais |

### E7. Tokens dos jogadores na troca

Os tokens hoje pertencem a uma cena, e ainda não há como criar outros. Sem uma regra para isso, o jogador chegaria à cena nova sem token e sem ver nada.

| Opção | O que muda |
| --- | --- |
| **A. Vão junto (recomendada, a confirmar)** | Na primeira vez, chegam ao ponto que o mestre marcou. Ao voltar a uma cena, cada token reaparece onde estava nela. Os tokens do mestre ficam na cena deles |
| B. Vão junto e sempre chegam ao ponto marcado | Mais simples, mas mostrar o mapa da região no meio de um combate faz todos perderem a posição |
| C. Não vão | Só serve depois que existir a criação de tokens |

Cada cena tem a opção "Trazer os tokens dos jogadores", ligada nos mapas com grid e desligada nos mapas abertos.

### E8. Claridade da cena

Hoje toda cena é escura, e um mapa sem luzes apareceria todo preto para os jogadores.

| Opção | O que muda |
| --- | --- |
| **A. Cena clara ou escura, com sugestão automática (recomendada, a confirmar)** | Escura se a cena receber luzes do arquivo, clara se não receber. Se o mestre importar sem as luzes, a sugestão passa a ser clara. Ele pode mudar. Na cena clara, o jogador vê até onde as paredes deixam, sem precisar de tocha |
| B. Sempre escura | Nenhum trabalho a mais, mas um mapa só com a imagem fica sem uso até existir a criação de luzes |

**Consequência da A:** em uma cena clara e sem paredes, como a criada só com a imagem, os jogadores com token veem o mapa inteiro. O VTT avisa o mestre, mas não impede. Para esconder o mapa, ele precisa de um arquivo com paredes. Se deixar escura uma cena sem luzes, os jogadores não veem o mapa, porque ainda não há como criar luzes.

Os níveis intermediários, como penumbra na cena toda, ficam para outra spec.

### E9. Luzes do arquivo

O Universal VTT traz um único alcance por luz. O VTT usa dois: luz normal e penumbra.

| Opção | O que muda |
| --- | --- |
| **A. Metade do alcance com luz normal e a outra metade com penumbra (recomendada, a confirmar)** | Mesma proporção da tocha do PF1e. Uma luz de alcance 8 vira 4 e 4 |
| B. Todo o alcance com luz normal | Cena mais clara, sem penumbra |

A cor e a força da luz são ignoradas, e o resumo avisa. Se a luz já estiver pintada na imagem, o mestre pode importar sem as luzes.

## O que cada programa exporta

Pesquisa feita em 2027-01-01. Nenhum arquivo real do dono foi aberto.

| Programa | O que exporta | Fonte |
| --- | --- | --- |
| Dungeondraft | PNG, JPEG, WebP e Universal VTT (`.dd2vtt`), com a imagem em PNG, paredes, portas e janelas juntas, luzes e pixels por quadrado. O padrão é 256 pixels por quadrado, e o máximo é 300 | [Referência do programa][dd-api] e [guia da comunidade][dd-uvtt] ([qualidade][dd-quality]) |
| Dungeon Alchemist | Universal VTT (`.dd2vtt`) e, para o Foundry, um `.json` com paredes e luzes. No guia antigo, a imagem `.jpg` ou o vídeo `.mp4` é escolhido à parte. No guia do Foundry 14, o fundo entra junto com o `.json` | [Guia antigo][da-foundry], [guia do Foundry 14][da-v14] e [ajuda do Roll20][roll20-uvtt] |
| Wonderdraft | Só imagem, em JPEG ou PNG | [Guia do programa][wd-guide], editado pela última vez em 2019 |

**O formato Universal VTT** é um JSON com a imagem dentro. As descrições mais completas são as da [Arkenforge][arkenforge] e a do [projeto uvtt2fgu][uvtt-wiki], que traz um [arquivo de exemplo][uvtt-sample]. Não há uma norma oficial.

- **Traz:** tamanho do mapa em quadrados, pixels por quadrado, paredes, objetos que bloqueiam a visão, portas e janelas, luzes, luz ambiente e a imagem em PNG ou WebP.
- **Não traz:** nome da cena, medida do quadrado em metros, tokens, sons, anotações, andares nem indicação de porta secreta.
- **Mapa recortado:** se o mestre exporta só uma parte do mapa, as posições continuam contadas a partir do mapa inteiro e precisam ser corrigidas.

**O que só um arquivo real confirma**

- Se o alcance das luzes vem em quadrados. O formato não diz isso com clareza, e os programas variam.
- Como cada programa marca portas e janelas. Há relatos de janelas que viram portas.
- O que o arquivo do Dungeon Alchemist traz por dentro, em que formato vem a imagem e quantos pixels há por quadrado. Um [usuário relata 72][roll20-da].
- Se o Dungeon Alchemist já exporta PNG ou WebP. As fontes se contradizem.
- Se o Wonderdraft exporta WebP, e se a versão atual continua sem paredes e sem luzes. Não encontrei indicação do contrário.
- O tamanho real dos arquivos do dono, em MB e em pixels, e se a grade já vem desenhada na imagem.

Antes do plano técnico, o dono deve enviar pelo menos um arquivo de cada programa que usa.

## Cenários de uso e testes

### História 1 - Importar um mapa pronto (Prioridade: P1)

O mestre envia um arquivo Universal VTT, confere um resumo e cria a cena com grid, paredes e luzes no lugar.

**Por que esta prioridade**: é o pedido principal e dispensa refazer no VTT o que o programa de mapas já fez.

**Teste independente**: importar um arquivo do Dungeondraft e um do Dungeon Alchemist e comparar paredes e luzes com a imagem.

**Cenários de aceite**:

1. **Dado** o mestre na aba Cenas, **quando** ele escolhe um arquivo `.dd2vtt`, `.uvtt` ou `.df2vtt`, **então** vê um resumo antes de a cena existir: imagem com grid, paredes e luzes por cima, nome sugerido, tamanho em quadrados e quantidade de cada item.
2. **Dado** um arquivo com itens que o VTT não usa ou muda, **quando** o resumo aparece, **então** ele lista cada tipo, a quantidade e o que vai acontecer, como "12 portas: entram como parede fechada" (E3).
3. **Dado** o resumo, **quando** o mestre confirma, **então** a cena entra na lista, e a tela dos jogadores não muda.
4. **Dado** o resumo, **quando** o mestre cancela, **então** nada fica guardado.
5. **Dado** um mapa exportado com recorte, **quando** ele é importado, **então** paredes e luzes ficam sobre os mesmos pontos do desenho.
6. **Dado** um mapa com a luz já pintada na imagem, **quando** o mestre desmarca "Trazer as luzes" no resumo, **então** a claridade sugerida passa a ser clara (E8), e a cena é criada sem as luzes.
7. **Dado** um arquivo danificado, de outro tipo ou acima dos limites, **quando** ele é enviado, **então** o mestre lê o que está errado e como resolver, e nada é criado.

---

### História 2 - Criar uma cena só com a imagem (Prioridade: P1)

O mestre envia uma imagem e ajusta o grid até ele coincidir com o desenho.

**Por que esta prioridade**: funciona com qualquer mapa, de qualquer programa ou comprado pronto.

**Teste independente**: enviar uma imagem com grade desenhada e margem nas bordas e alinhar o grid em todos os cantos.

**Cenários de aceite**:

1. **Dado** o mestre na aba Cenas, **quando** ele envia uma imagem aceita, **então** escolhe entre mapa com grid e mapa aberto (E5).
2. **Dado** um mapa com grid, **quando** ele informa quantos quadrados o mapa tem na largura ou quantos pixels tem cada quadrado, **então** as linhas aparecem sobre a imagem na hora.
3. **Dado** as linhas fora do lugar, **quando** ele desloca o grid na horizontal e na vertical, com o mouse, o teclado ou números, **então** as linhas acompanham.
4. **Dado** uma imagem com grade já desenhada, **quando** o mestre desliga "Mostrar linhas do grid", **então** as linhas do VTT somem, e os tokens continuam se encaixando.
5. **Dado** uma cena criada só com a imagem, **quando** o mestre a coloca em jogo, **então** ela não tem paredes nem luzes e fica clara (E8).

---

### História 3 - Jogar sem revelar segredos (Prioridade: P1)

O jogador usa a cena nova e recebe só o que pode ver.

**Por que esta prioridade**: sem isso, colocar um mapa próprio em jogo entrega os segredos da aventura.

**Teste independente**: inspecionar tudo o que o navegador do jogador recebe em uma cena com sala fechada, porta, luz e token escondidos.

**Cenários de aceite** (1 e 2 dependem da E1, e o 6 depende da E8):

1. **Dado** uma sala que nenhum token do jogador vê, **quando** os dados recebidos pelo navegador dele são inspecionados, **então** não há a imagem da sala nem as paredes, portas, luzes e tokens dela.
2. **Dado** esse jogador, **quando** o token dele passa a ver a sala, **então** a parte visível aparece na tela dele.
3. **Dado** uma porta importada, **quando** o jogador a vê ou tenta atravessá-la, **então** nada na tela, nos dados ou na recusa a diferencia de uma parede.
4. **Dado** um jogador conectado, **quando** ele tenta abrir a lista, a imagem, a miniatura ou o arquivo de qualquer cena, inclusive pelo endereço direto, **então** o servidor recusa sem dizer se a cena existe.
5. **Dado** um jogador, **quando** ele tenta enviar, mudar, apagar ou colocar uma cena em jogo, **então** o servidor recusa.
6. **Dado** uma cena com grid, clara e sem paredes, **quando** o mestre vê o resumo ou vai colocá-la em jogo, **então** é avisado de que os jogadores com token nela verão o mapa inteiro, e pode cancelar. O mesmo aviso aparece antes de ele tornar clara uma cena sem paredes que já está em jogo.

---

### História 4 - Trocar de cena (Prioridade: P1)

O mestre prepara uma cena com calma e leva os jogadores quando chega a hora.

**Por que esta prioridade**: uma aventura usa vários mapas, e a cena nova precisa chegar aos jogadores.

**Teste independente**: com dois jogadores conectados, abrir outra cena como mestre, colocá-la em jogo e voltar para a primeira.

**Cenários de aceite** (dependem da E6 e da E7):

1. **Dado** várias cenas, **quando** o mestre abre a aba Cenas, **então** vê um cartão para cada uma, com miniatura e nome, e a marca "Em jogo" na que os jogadores veem.
2. **Dado** uma cena em jogo, **quando** o mestre abre outra, **então** só a tela dele muda, e um aviso mostra que os jogadores estão em outra cena.
3. **Dado** o mestre em outra cena, **quando** um jogador move o token, **então** o movimento vale normalmente na cena em jogo.
4. **Dado** uma cena que recebe os tokens dos jogadores pela primeira vez, **quando** o mestre a coloca em jogo, **então** ele marca antes o ponto de chegada. Se cancelar, nada muda.
5. **Dado** o ponto marcado, **quando** a cena entra em jogo, **então** todos os jogadores passam para ela, e os tokens deles aparecem perto do ponto, sem atravessar paredes.
6. **Dado** um combate interrompido para mostrar outra cena, **quando** o mestre volta à primeira, **então** cada token está onde estava.
7. **Dado** um jogador fora da mesa durante a troca, **quando** ele entra, **então** vai para a cena em jogo, com o token dele.
8. **Dado** uma cena em jogo, **quando** o servidor reinicia, **então** ela continua em jogo, e as demais continuam na lista.

---

### História 5 - Mostrar um mapa de região (Prioridade: P2)

O mestre mostra o mapa do mundo ou da cidade, sem grid nem escuridão.

**Por que esta prioridade**: atende ao Wonderdraft, mas o jogo tático não depende dele.

**Teste independente**: enviar uma imagem como mapa aberto e colocá-la em jogo para um jogador com token e outro sem.

**Cenários de aceite** (dependem da E5):

1. **Dado** uma imagem enviada como mapa aberto, **quando** o mestre a cria, **então** é avisado de que os jogadores verão a imagem inteira e todos os tokens dela.
2. **Dado** um mapa aberto em jogo, **quando** qualquer jogador olha a tela, com ou sem token, **então** vê a imagem inteira, sem escuridão.
3. **Dado** um mapa aberto que não traz os tokens dos jogadores, **quando** ele sai de jogo, **então** os tokens estão onde estavam na cena anterior.

---

### História 6 - Ajustar e apagar cenas (Prioridade: P3)

O mestre corrige uma cena já criada e apaga as que não usa.

**Por que esta prioridade**: sem isso, o mestre ainda pode criar a cena de novo.

**Teste independente**: renomear uma cena, mudar o grid e a claridade e apagar outra.

**Cenários de aceite**:

1. **Dado** uma cena, **quando** o mestre abre os ajustes dela, **então** pode mudar o nome, a medida do quadrado, a claridade, as linhas do grid, o ponto de chegada e a opção de trazer os tokens.
2. **Dado** uma cena criada só com a imagem, **quando** o mestre muda o grid, **então** os tokens vão para o quadrado mais próximo de onde estavam no desenho.
3. **Dado** uma cena em jogo, **quando** o mestre muda um ajuste, **então** os jogadores veem a mudança sem recarregar a página.
4. **Dado** uma cena fora de jogo, **quando** o mestre pede para apagá-la, **então** a confirmação diz o nome, quantos tokens do mestre serão apagados e que não há como desfazer.
5. **Dado** a cena em jogo, **quando** o mestre tenta apagá-la, **então** é orientado a colocar outra em jogo antes.

### Casos de borda

- **Envio interrompido:** se a conexão cair ou o servidor fechar no meio do envio, nenhuma cena incompleta aparece na lista.
- **Disco cheio:** o mestre é avisado, e as cenas existentes não mudam.
- **Itens fora do mapa:** a parte da parede que passa da borda é cortada. Luzes e paredes totalmente fora são ignoradas e contadas no resumo.
- **Parede sem comprimento ou luz sem alcance:** é ignorada e contada no resumo.
- **Dados que não batem com a imagem:** se o tamanho em quadrados e os pixels por quadrado não correspondem à imagem, o mestre é avisado no resumo e pode cancelar.
- **Arquivo sem imagem:** é recusado com uma explicação.
- **Arquivo com informação desconhecida:** ela é ignorada, sem impedir a importação. Se faltar uma informação essencial, a mensagem diz qual.
- **Arquivo de outro tipo com extensão trocada:** é recusado pelo conteúdo, e não pela extensão.
- **JSON do Foundry (E2):** é reconhecido e recusado com a orientação de exportar em Universal VTT.
- **Quadrados cortados pela borda:** aparecem na imagem, mas não recebem tokens.
- **Nome repetido:** duas cenas podem ter o mesmo nome, e o mestre as distingue pela miniatura.
- **Troca durante um movimento:** um movimento que chega depois da troca é recusado e não mexe na cena nova.
- **Pouco espaço no ponto de chegada:** os tokens dividem o quadrado, como a spec 001 permite.
- **Apagar a cena onde ficaram tokens de jogadores:** eles não são apagados. Chegam pelo ponto marcado na próxima cena que os trouxer.
- **Imagem demorada para abrir:** o jogador vê "Abrindo a cena…". A imagem da próxima cena não é enviada antes da hora, porque a revelaria.
- **Imagem que falta no disco:** o mestre é avisado no cartão da cena, e a mesa continua abrindo. Isso pode acontecer ao restaurar um backup antigo, que hoje não guarda as imagens.
- **Um mundo já criado:** a cena atual vira a primeira da lista e continua em jogo, sem perder nada.

## Requisitos

### Requisitos funcionais

**Importação**

- **FR-001**: O mestre DEVE poder criar uma cena com um arquivo Universal VTT ou com uma imagem (E2).
- **FR-002**: Todo envio DEVE passar por um resumo com a imagem, o grid e a quantidade de paredes, objetos que bloqueiam a visão, portas, janelas e luzes, antes de a cena ser criada.
- **FR-003**: O sistema DEVE informar tudo o que ignora ou muda do arquivo, com a quantidade.
- **FR-004**: As posições do arquivo DEVEM coincidir com o desenho, inclusive em mapas recortados.
- **FR-005**: Portas e janelas DEVEM bloquear movimento, luz e visão como paredes, e continuar guardadas com o tipo que tinham no arquivo (E3).
- **FR-006**: Objetos que bloqueiam a visão DEVEM entrar como paredes. O mestre DEVE poder deixá-los de fora no resumo, assim como as luzes.
- **FR-007**: As luzes DEVEM entrar acesas, com o alcance dividido conforme a E9.
- **FR-008**: Uma importação recusada, cancelada ou interrompida NÃO PODE criar cena nem deixar arquivos.

**Itens que o VTT ainda não tem**

| Item | De onde vem | O que acontece |
| --- | --- | --- |
| Portas e janelas | Universal VTT | Viram parede fechada e ficam guardadas (E3) |
| Cor e força da luz | Universal VTT | Ignoradas, com aviso |
| Luz que não faz sombra | Universal VTT | Passa a fazer sombra, com aviso |
| Luz ambiente | Universal VTT | Ignorada, com aviso quando tem cor. A claridade segue a E8 |
| Sons, anotações, tokens, desenhos e andares | Só no JSON do Foundry | Não chegam nesta spec. Na opção B da E2, seriam ignorados com aviso, e o jogador não saberia deles |

**Imagem**

- **FR-009**: O sistema DEVE aceitar somente os formatos e tamanhos da E4, conferidos pelo conteúdo do arquivo.
- **FR-010**: A recusa por tamanho DEVE dizer o limite, o valor do arquivo e, quando o grid é conhecido, quantos pixels por quadrado usar na nova exportação.
- **FR-011**: Os limites DEVEM valer também para a imagem de dentro do Universal VTT.

**Grid**

- **FR-012**: Em uma cena criada só com a imagem, o mestre DEVE poder definir o tamanho e o deslocamento do grid, com prévia imediata.
- **FR-013**: Em uma cena de Universal VTT, o grid DEVE vir do arquivo e não pode ser redimensionado, para não separar as paredes do desenho.
- **FR-014**: O mapa DEVE ter de 1 a 200 quadrados de cada lado, como hoje.
- **FR-015**: A medida do quadrado DEVE começar em 1,5 metro, e o mestre DEVE poder mudá-la.
- **FR-016**: O mestre DEVE poder mostrar ou esconder as linhas do grid.
- **FR-017**: O mestre DEVE poder criar um mapa aberto, conforme a E5.

**Claridade**

- **FR-018**: Cada cena com grid DEVE ser clara ou escura, conforme a E8. Na clara, o jogador vê tudo o que está na linha de visão dos tokens dele.
- **FR-031**: Se uma cena com grid for clara e não tiver paredes, o sistema DEVE avisar o mestre de que os jogadores com token nela verão o mapa inteiro. O aviso DEVE aparecer no resumo, antes de a cena entrar em jogo e antes de uma cena em jogo ficar assim (E8).

**Cenas**

- **FR-019**: O mestre DEVE ver todas as cenas na aba Cenas, conforme o [desenho aprovado](../002-layout-da-mesa/design.md), e poder criar, ajustar e apagar.
- **FR-020**: Exatamente uma cena DEVE estar em jogo, e o mestre DEVE poder abrir outra sem levar os jogadores (E6).
- **FR-021**: Colocar uma cena em jogo DEVE ser uma ação própria, separada de abri-la.
- **FR-022**: Os tokens dos jogadores DEVEM acompanhar a troca conforme a E7, com o mesmo dono. Cada token DEVE estar em uma única cena por vez.
- **FR-023**: A cena em jogo NÃO PODE ser apagada.
- **FR-024**: O sistema DEVE guardar as cenas, a que está em jogo e a posição dos tokens em cada uma, e restaurá-las ao reiniciar.

**Permissões e informação escondida**

- **FR-025**: Somente o mestre DEVE enviar, abrir, ajustar, apagar e colocar cenas em jogo, e o servidor DEVE conferir isso em cada pedido.
- **FR-026**: O servidor DEVE enviar ao jogador somente o que a E1 permite.
- **FR-027**: O sistema NÃO PODE enviar ao jogador o nome, a imagem, a miniatura ou a existência de outra cena, nem dos itens ignorados.
- **FR-028**: O sistema NÃO PODE indicar ao jogador que uma parede é porta, janela ou passagem secreta.
- **FR-029**: Nenhum jogador DEVE receber uma cena criada pelo mestre antes que o FR-026 esteja pronto.

**Acesso**

- **FR-030**: Tudo DEVE funcionar só com o teclado e seguir as regras de contraste, foco e nomes de botões da spec 002.

### Entidades principais

- **Cena**: nome, imagem, tamanho em quadrados, grid, medida do quadrado, claridade, tipo (com grid ou aberta), ponto de chegada, paredes, luzes e tokens.
- **Grid**: tamanho do quadrado na imagem, deslocamento e se as linhas aparecem.
- **Parede**: segmento entre dois pontos, com a origem dele: parede, objeto, porta ou janela. O jogador não recebe a origem.
- **Cena em jogo**: a única que os jogadores veem.
- **Resumo da importação**: o que será criado, mudado e ignorado. Existe só até o mestre confirmar ou cancelar.

## Critérios de sucesso

- **SC-001**: O mestre importa um arquivo Universal VTT e o coloca em jogo em menos de 1 minuto, sem ajuda e sem contar o envio.
- **SC-002**: O mestre alinha o grid de uma imagem de 30×30 quadrados em menos de 2 minutos, com erro de até um décimo de quadrado em qualquer canto.
- **SC-003**: Em um arquivo real de cada programa do dono, todas as paredes e luzes ficam a até um décimo de quadrado do desenho.
- **SC-004**: Em nenhum teste o navegador do jogador recebe algo que a E1 e os FR-027 e FR-028 proíbem.
- **SC-005**: Em rede local, 95% dos movimentos continuam aparecendo em até 200 ms, com 1 mestre e 5 jogadores em um mapa importado de 8192 pixels de lado.
- **SC-006**: Em rede local, 95% das trocas de cena mostram o mapa aos jogadores em até 5 segundos.
- **SC-007**: As metas de quadros e memória da spec 001 (SC-004 e SC-007) continuam atendidas em um mapa importado com 1.000 trechos de parede e 50 luzes. A medição em um computador de 8 GB continua pendente, como na spec 001.
- **SC-008**: Após 10 trocas de cena e um reinício, todos os tokens têm o dono e a posição esperados.

## Fora desta spec

- Importar o JSON do Foundry (E2).
- Portas que abrem, fecham, trancam ou são secretas (E3).
- Desenhar ou editar paredes e luzes no VTT. Os erros do arquivo são corrigidos no programa de mapas.
- Criar tokens. Até existir essa função, uma cena nova tem só os tokens dos jogadores, e o mestre não consegue colocar monstros nela.
- Trocar a imagem de uma cena pronta ou importar de novo por cima dela. O mestre cria outra cena.
- Mapas animados, com vários andares ou com grid hexagonal.
- Sons, anotações e áreas especiais.
- Memória das áreas já exploradas (névoa de guerra). O jogador vê só o que os tokens dele veem agora.
- Cor da luz, penumbra na cena toda, visão na penumbra e visão no escuro.
- Pastas e busca na lista de cenas.

## Premissas

- O mestre tem o direito de usar os mapas que envia. Eles ficam só na máquina dele e não entram no repositório.
- Um arquivo real do dono só serve de exemplo nos testes do repositório, que é público, se ele permitir. Sem isso, os testes usam arquivos feitos para o projeto.
- O layout da spec 002 está pronto antes da implementação desta.
- A exceção ao princípio IV da spec 002 continua valendo para a cena de exemplo até esta spec ser implementada.

## Esclarecimentos

### 2026-12-23

- **Como os mapas devem funcionar?** Como no Foundry, com o envio da imagem e do JSON.
- **De quais programas vêm os mapas?** De programas como Dungeondraft, Wonderdraft e Dungeon Alchemist.

### Pendentes

- As escolhas E1 a E9.
- Os arquivos reais de cada programa.

[dd-api]: https://megasploot.github.io/DungeondraftModdingAPI/reference/Exporter
[dd-uvtt]: https://dungeondraft-encyclopaedia.gitbook.io/guide/final-steps/exporting-your-map/universal-vtt
[dd-quality]: https://dungeondraft-encyclopaedia.gitbook.io/guide/final-steps/exporting-your-map/quality-settings
[da-foundry]: https://www.dungeonalchemist.com/import-to-foundry
[da-v14]: https://www.dungeonalchemist.com/import-to-foundry-v14
[roll20-uvtt]: https://help.roll20.net/hc/en-us/articles/41643201127831-Universal-Virtual-Tabletop-UVTT-Support
[roll20-da]: https://app.roll20.net/forum/post/12799589/using-uvtt-with-dungeon-alchemist
[wd-guide]: https://github.com/Megasploot/Wonderdraft/wiki/Quick-Guide
[arkenforge]: https://arkenforge.com/universal-vtt-files/?v=3a1ed7090bfa
[uvtt-wiki]: https://github-wiki-see.page/m/Imagix/uvtt2fgu/wiki/Dungeondraft-.dd2vtt-file-format
[uvtt-sample]: https://raw.githubusercontent.com/Imagix/uvtt2fgu/main/exampleMaps/sampleMap.dd2vtt
