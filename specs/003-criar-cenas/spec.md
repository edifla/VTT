# Spec 003: Criar cenas

**Branch**: definido por issue no Jira
**Criada em**: 2027-01-01
**Status**: Aprovada
**Entrada**: "Os mapas devem funcionar como no Foundry, com o envio da imagem e do JSON."

## Objetivo

Permitir que o mestre jogue nos próprios mapas. Hoje a mesa só tem a cena de exemplo. Com esta spec, ele envia o que o programa de mapas gerou, confere o resultado e leva os jogadores para a cena nova, com paredes, portas, janelas e luzes funcionando.

Os mapas do mestre têm segredos. Por isso a spec também define o que o navegador do jogador pode receber.

## Decisões do dono

Dadas em 2027-01-02.

| Nº | Assunto | Decisão |
| --- | --- | --- |
| E1 | O que o jogador recebe | Só o que ele vê. Paredes bloqueiam movimento e visão, e o escuro bloqueia a visão |
| E2 | Formatos | A imagem com o JSON, como no mapa enviado pelo dono. Também o Universal VTT, para o Dungeondraft, e só a imagem |
| E3 | Portas e janelas | Funcionam já nesta versão, como no Foundry |
| E4 | Limites da imagem | O mapa enviado, de 7500 × 7200 pixels, tem de ser aceito. PNG, JPEG e WebP, até 100 MB e 8192 pixels de lado |
| E5 | Mapas de região | A cena tem a opção de desligar a visão dos tokens, como no Foundry, e o mapa todo aparece |
| E6 | Troca entre cenas | O mestre prepara uma cena enquanto os jogadores estão em outra |
| E7 | Tokens dos jogadores na troca | Vão junto |
| E8 | Claridade | Escura se a cena receber luzes, clara se não receber. Se ela receber luzes e o arquivo disser se é clara ou escura, vale o arquivo |
| E9 | Luzes | O mais fiel possível ao arquivo |

### O que o jogador recebe (E1)

Alguém com conhecimento técnico consegue ver tudo o que o navegador recebe, mesmo que a tela esconda. Por isso o servidor envia só o que o jogador vê, e esta spec não usa exceção ao princípio IV da constituição. A exceção das specs 001 e 002 não vale aqui.

| Item | O que o jogador recebe |
| --- | --- |
| Imagem | Só as partes que algum token dele vê naquele momento |
| Paredes e janelas | Nada além do contorno da área que ele vê |
| Portas comuns | Só as que ele vê: a posição e se está aberta ou fechada |
| Porta trancada | A mesma informação de uma porta fechada. Ele descobre a tranca ao tentar abrir |
| Porta secreta | Nada que a diferencie de uma parede. Se o mestre a abre, o jogador só vê a passagem |
| Luzes | Só a claridade e a cor na área que ele vê, sem lista, nome, posição ou alcance |
| Tokens | Só os que ele vê, como na spec 001 |
| Tamanho e grid | O tamanho do mapa em quadrados, a medida do quadrado e a aparência das linhas |
| Outras cenas | Nada, nem o nome, a miniatura ou a quantidade |
| Nome da cena | Nada, pois pode ser uma revelação, como "Covil do dragão" |
| Itens ignorados na importação | Nada |

**Limites**

- O VTT não sabe o que está desenhado. Se a imagem mostra uma porta secreta, o jogador a vê quando chega perto.
- O que o jogador já viu não pode ser recolhido. Ele pode ter feito uma captura de tela.
- Com a visão dos tokens desligada (E5), o mestre decide mostrar tudo, e o navegador recebe a imagem inteira, todos os tokens e as portas comuns. Portas secretas e trancas continuam escondidas.
- Em uma cena clara e sem paredes, nada bloqueia a visão, e o jogador com token nela vê o mapa inteiro. Isso acontece com todo mapa criado só com a imagem. O mestre é avisado antes.

## Os formatos

### Imagem com JSON

É o formato do mapa enviado pelo dono. Os campos são os de uma cena do Foundry, na forma usada por programas que exportam para ele. O Dungeon Alchemist é a origem provável, mas o arquivo não diz.

| No arquivo do dono | Valor | O que a cena recebe |
| --- | --- | --- |
| Tamanho e grid | 7500 × 7200 pixels, com 150 por quadrado | 50 × 48 quadrados |
| Medida do quadrado | 5 pés | 1,5 metro |
| Linhas do grid | Preto, com opacidade de 20% | A mesma cor e a mesma opacidade |
| Claridade | Iluminação global ligada, escuridão 0 | Cena clara |
| Paredes | 296 trechos que bloqueiam movimento e visão | Paredes |
| Passagens que só bloqueiam o movimento | 52 trechos | Janelas. Algumas podem ser grades, e funcionam do mesmo jeito |
| Portas | 15, sem dizer se estão abertas | Portas comuns, fechadas |
| Luzes | 25: 20 com alcance de 25 pés e 5 com alcance de 20 pés, metade com luz normal | Alcance total de 5 e de 4 quadrados, com 2,5 e 2 de luz normal |
| Cor das luzes | Dois tons de laranja, com intensidade 0 | A cor fica guardada, mas não aparece, como no arquivo |
| Imagem | O JSON não a contém nem diz o nome dela | O mestre envia os dois arquivos juntos |

**O que o teste com esse mapa mostrou**, com o JSON desenhado sobre a imagem:

- Paredes, portas e luzes coincidem com o desenho.
- As paredes **não** coincidem com as linhas do grid. Elas ficam até meio quadrado fora, porque o programa desenha as paredes com perspectiva. Encaixá-las no grid as separaria do desenho, então a posição do arquivo é mantida.
- As 15 portas dão passagem de um quadrado a outro quando abertas.
- Em 43 das 52 janelas, há uma parede cheia quase encostada, que impede de ver através delas. Isso vem do arquivo. A spec mantém o arquivo como está e avisa o mestre.

**Cenas exportadas pelo próprio Foundry** usam campos diferentes conforme a versão. Nenhum arquivo desses foi analisado. O VTT só aceita um que tenha os campos da tabela e, nos demais casos, explica a recusa.

### Universal VTT

É um arquivo só, com a imagem dentro, e as extensões `.dd2vtt`, `.uvtt` e `.df2vtt` são o mesmo formato. As descrições mais completas são as da [Arkenforge][arkenforge] e a do [projeto uvtt2fgu][uvtt-wiki], com um [arquivo de exemplo][uvtt-sample]. Não há uma norma oficial.

- **Traz:** tamanho em quadrados, pixels por quadrado, paredes, objetos que bloqueiam a visão, portas e janelas, luzes com cor e força, luz ambiente e a imagem em PNG ou WebP.
- **Não traz:** nome, medida do quadrado em metros, sons, tokens nem indicação de porta secreta.
- **Portas e janelas:** o arquivo só diz se a passagem está "fechada". Como no [Roll20][roll20-uvtt], a fechada entra como porta, e a outra, como janela. O Dungeondraft [não separa as duas][dd-portal], e por isso o mestre pode corrigir o tipo.
- **Luzes:** há um alcance só, entendido em quadrados. Metade vira luz normal e metade, penumbra, a mesma divisão do [Foundry][fvtt-light] em uma luz nova.
- **Mapa recortado:** as posições continuam contadas a partir do mapa inteiro e precisam ser corrigidas.

### O que cada programa exporta

| Programa | O que exporta | Fonte |
| --- | --- | --- |
| Dungeondraft | PNG, JPEG, WebP e Universal VTT. O padrão é 256 pixels por quadrado, e o máximo é 300 | [Referência do programa][dd-api] e [guia da comunidade][dd-quality] |
| Dungeon Alchemist | Universal VTT e, para o Foundry, um `.json` com paredes e luzes. No guia antigo, a imagem é escolhida à parte. No guia do Foundry 14, o fundo entra junto | [Guia antigo][da-foundry], [guia do Foundry 14][da-v14] e [ajuda do Roll20][roll20-uvtt] |
| Wonderdraft | Só imagem, em JPEG ou PNG | [Guia do programa][wd-guide], editado pela última vez em 2019 |

**O que falta confirmar com arquivos reais**

- Um JSON de cena escura: a leitura de que a iluminação global desligada indica cena escura, pois o mapa do dono é claro.
- Um `.dd2vtt` do Dungeondraft: o alcance das luzes e como portas e janelas vêm marcadas.
- Uma imagem do Wonderdraft: formato e tamanho.
- O tamanho em MB da imagem original do dono. O envio pela conversa a reduziu.

Esses arquivos não impedem o plano da imagem com JSON. A parte do Universal VTT só fica pronta depois de testada com um arquivo real.

### Limites da imagem (E4)

O lado de 8192 pixels vem do plano da spec 001, por causa dos computadores com 8 GB de memória. O mapa do dono cabe. No Dungeondraft, o padrão de 256 pixels por quadrado permite só 32 quadrados de lado, e com 100 cabem 81. Uma imagem maior é recusada, com a orientação de como exportar de novo.

## Cenários de uso e testes

### História 1 - Importar um mapa pronto (Prioridade: P1)

O mestre envia os arquivos do mapa, confere um resumo e cria a cena com tudo no lugar.

**Por que esta prioridade**: é o pedido principal e dispensa refazer no VTT o que o programa de mapas já fez.

**Teste independente**: importar o mapa enviado pelo dono e comparar o resultado com a tabela de [Imagem com JSON](#imagem-com-json).

**Cenários de aceite**:

1. **Dado** o mestre na aba Cenas, **quando** ele envia a imagem e o JSON juntos, em qualquer ordem e com quaisquer nomes, **então** vê um resumo antes de a cena existir: imagem com grid, paredes, portas, janelas e luzes por cima, nome, tamanho em quadrados e quantidade de cada item.
2. **Dado** só o JSON, **quando** ele é enviado, **então** o mestre é orientado a escolher também a imagem.
3. **Dado** um arquivo Universal VTT, **quando** ele é enviado sozinho, **então** o mesmo resumo aparece.
4. **Dado** um arquivo com itens que o VTT não usa ou muda, **quando** o resumo aparece, **então** ele lista cada tipo, a quantidade e o que vai acontecer.
5. **Dado** janelas com parede cheia encostada, **quando** o resumo aparece, **então** ele diz quantas são, mostra onde ficam e avisa que não se vê através delas.
6. **Dado** o resumo, **quando** o mestre confirma, **então** a cena entra na lista, e a tela dos jogadores não muda.
7. **Dado** o resumo, **quando** o mestre cancela, **então** nada fica guardado.
8. **Dado** paredes fora das linhas do grid, **quando** o mapa é importado, **então** elas ficam na posição do arquivo, sobre o desenho.
9. **Dado** um mapa com a luz já pintada na imagem, **quando** o mestre desmarca "Trazer as luzes" no resumo, **então** a cena é criada sem elas, e a claridade sugerida passa a ser clara, mesmo que o JSON diga que a cena é escura.
10. **Dado** um arquivo danificado, de outro tipo ou acima dos limites, **quando** ele é enviado, **então** o mestre lê o que está errado e como resolver, e nada é criado.

---

### História 2 - Usar portas e janelas (Prioridade: P1)

O jogador abre as portas que vê. O mestre controla todas, tranca e guarda segredos.

**Por que esta prioridade**: sem portas, um mapa com salas fechadas não pode ser explorado.

**Teste independente**: no mapa do dono, abrir, fechar e trancar uma porta com o mestre e um jogador conectados e olhar por uma janela sem parede encostada.

**Cenários de aceite**:

1. **Dado** uma porta fechada, **quando** um token de jogador tenta passar ou olhar através dela, **então** ela bloqueia movimento, visão e luz como uma parede.
2. **Dado** uma porta comum que o token do jogador vê, **quando** ele clica no ícone dela, **então** ela abre ou fecha para todos, e a visão e a luz mudam na hora.
3. **Dado** uma porta aberta, **quando** um token passa por ela, **então** o movimento é aceito.
4. **Dado** uma porta fechada, **quando** o mestre clica no ícone dela com o botão direito, **então** ela fica trancada ou destrancada.
5. **Dado** uma porta trancada, **quando** o jogador tenta abri-la, **então** ela não abre, e ele lê "A porta está trancada".
6. **Dado** uma porta secreta fechada, **quando** o jogador olha a tela, inspeciona os dados ou tenta abri-la, **então** nada a diferencia de uma parede. O mestre a vê com um ícone próprio.
7. **Dado** uma porta secreta, **quando** o mestre a abre, **então** quem está à vista vê a passagem e pode atravessá-la, mas não vê ícone nem consegue fechá-la.
8. **Dado** uma janela, **quando** um token está perto dela, **então** vê através dela, e a luz passa, mas ele não atravessa.
9. **Dado** uma porta que o jogador não vê, **quando** ele tenta abri-la por qualquer meio, **então** o servidor recusa, sem dizer se ela existe.
10. **Dado** uma porta ou janela que entrou com o tipo errado, **quando** o mestre abre os ajustes da cena e a escolhe no mapa, **então** pode mudá-la para porta comum, porta secreta, janela ou parede.
11. **Dado** um participante que usa só o teclado, **quando** ele percorre a tela com Tab, **então** alcança cada porta que pode usar, sabe se está aberta ou fechada e a abre com Enter. O mestre a tranca com a tecla de menu ou Shift+F10.
12. **Dado** portas abertas e trancadas, **quando** o servidor reinicia, **então** elas continuam como estavam.

Não há distância máxima para abrir uma porta. A [documentação do Foundry][fvtt-walls] pede apenas que o jogador veja o lugar dela.

---

### História 3 - Criar uma cena só com a imagem (Prioridade: P1)

O mestre envia uma imagem e ajusta o grid até ele coincidir com o desenho.

**Por que esta prioridade**: funciona com qualquer mapa, de qualquer programa ou comprado pronto.

**Teste independente**: enviar uma imagem com grade desenhada e margem nas bordas e alinhar o grid em todos os cantos.

**Cenários de aceite**:

1. **Dado** uma imagem aceita, **quando** o mestre informa quantos quadrados o mapa tem na largura ou quantos pixels tem cada quadrado, **então** as linhas aparecem sobre a imagem na hora.
2. **Dado** as linhas fora do lugar, **quando** ele desloca o grid na horizontal e na vertical, com o mouse, o teclado ou números, **então** as linhas acompanham.
3. **Dado** uma imagem com grade já desenhada, **quando** o mestre desliga "Mostrar linhas do grid", **então** as linhas do VTT somem, e os tokens continuam se encaixando.
4. **Dado** uma cena criada só com a imagem, **quando** o mestre a coloca em jogo, **então** ela não tem paredes nem luzes e fica clara.

---

### História 4 - Jogar sem revelar segredos (Prioridade: P1)

O jogador usa a cena nova e recebe só o que pode ver.

**Por que esta prioridade**: sem isso, colocar um mapa próprio em jogo entrega os segredos da aventura.

**Teste independente**: inspecionar tudo o que o navegador do jogador recebe em uma cena com sala fechada, porta secreta, porta trancada, luz e token escondidos.

**Cenários de aceite**:

1. **Dado** uma sala que nenhum token do jogador vê, **quando** os dados recebidos pelo navegador dele são inspecionados, **então** não há a imagem da sala nem as paredes, portas, luzes e tokens dela.
2. **Dado** esse jogador, **quando** uma porta se abre ou o token dele anda e passa a ver a sala, **então** só a parte visível é enviada e aparece na tela.
3. **Dado** uma cena escura, **quando** uma área está na linha de visão, mas sem luz, **então** o jogador não recebe a imagem nem os tokens dela.
4. **Dado** um jogador conectado, **quando** ele tenta abrir a lista, a imagem, a miniatura ou o arquivo de qualquer cena, inclusive pelo endereço direto, **então** o servidor recusa sem dizer se a cena existe.
5. **Dado** um jogador, **quando** ele tenta enviar, mudar, apagar ou colocar uma cena em jogo, ou trancar uma porta, **então** o servidor recusa.
6. **Dado** uma cena com a visão dos tokens ligada, clara e sem paredes, **quando** o mestre vê o resumo ou vai colocá-la em jogo, **então** é avisado de que os jogadores com token nela verão o mapa inteiro, e pode cancelar. O mesmo aviso aparece antes de uma cena em jogo ficar assim.

---

### História 5 - Trocar de cena (Prioridade: P1)

O mestre prepara uma cena com calma e leva os jogadores quando chega a hora.

**Por que esta prioridade**: uma aventura usa vários mapas, e a cena nova precisa chegar aos jogadores.

**Teste independente**: com dois jogadores conectados, abrir outra cena como mestre, colocá-la em jogo e voltar para a primeira.

**Cenários de aceite**:

1. **Dado** várias cenas, **quando** o mestre abre a aba Cenas, **então** vê um cartão para cada uma, com miniatura e nome, e a marca "Em jogo" na que os jogadores veem.
2. **Dado** uma cena em jogo, **quando** o mestre abre outra, **então** só a tela dele muda, e um aviso mostra que os jogadores estão em outra cena.
3. **Dado** o mestre em outra cena, **quando** um jogador move o token ou abre uma porta, **então** a ação vale normalmente na cena em jogo.
4. **Dado** uma cena que recebe os tokens dos jogadores pela primeira vez, **quando** o mestre a coloca em jogo, **então** ele marca antes o ponto de chegada. Se cancelar, nada muda.
5. **Dado** o ponto marcado, **quando** a cena entra em jogo, **então** todos os jogadores passam para ela, e os tokens deles aparecem perto do ponto, sem ficar do outro lado de uma parede ou porta fechada.
6. **Dado** um combate interrompido para mostrar outra cena, **quando** o mestre volta à primeira, **então** cada token está onde estava.
7. **Dado** um jogador fora da mesa durante a troca, **quando** ele entra, **então** vai para a cena em jogo, com o token dele.
8. **Dado** uma cena em jogo, **quando** o servidor reinicia, **então** ela continua em jogo, e as demais continuam na lista.

---

### História 6 - Mostrar o mapa todo (Prioridade: P2)

O mestre desliga a visão dos tokens em uma cena, como no mapa do mundo ou de uma cidade, e todos veem tudo.

**Por que esta prioridade**: atende ao Wonderdraft, mas o jogo tático não depende disso.

**Teste independente**: desligar a visão dos tokens em uma cena e colocá-la em jogo para um jogador com token e outro sem.

**Cenários de aceite**:

1. **Dado** qualquer cena, **quando** o mestre desliga "Visão dos tokens", na criação ou nos ajustes, **então** é avisado de que os jogadores verão a imagem inteira e todos os tokens dela.
2. **Dado** essa cena em jogo, **quando** qualquer jogador olha a tela, com ou sem token, **então** vê o mapa inteiro, sem escuridão.
3. **Dado** essa cena com paredes, **quando** um jogador move o token, **então** paredes, janelas e portas fechadas continuam bloqueando o movimento.
4. **Dado** essa cena com uma porta secreta, **quando** os dados do jogador são inspecionados, **então** nada a indica.
5. **Dado** uma cena que não traz os tokens dos jogadores, **quando** ela sai de jogo, **então** os tokens estão onde estavam na cena anterior.

---

### História 7 - Ajustar e apagar cenas (Prioridade: P3)

O mestre corrige uma cena já criada e apaga as que não usa.

**Por que esta prioridade**: sem isso, o mestre ainda pode criar a cena de novo.

**Teste independente**: renomear uma cena, mudar a claridade e apagar outra.

**Cenários de aceite**:

1. **Dado** uma cena, **quando** o mestre abre os ajustes dela, **então** pode mudar o nome, a medida do quadrado, a claridade, a visão dos tokens, as linhas do grid, o ponto de chegada, a opção de trazer os tokens e o tipo de cada porta e janela.
2. **Dado** uma cena criada só com a imagem, **quando** o mestre muda o grid, **então** os tokens vão para o quadrado mais próximo de onde estavam no desenho.
3. **Dado** uma cena em jogo, **quando** o mestre muda um ajuste, **então** os jogadores veem a mudança sem recarregar a página.
4. **Dado** uma cena fora de jogo, **quando** o mestre pede para apagá-la, **então** a confirmação diz o nome, quantos tokens do mestre serão apagados e que não há como desfazer.
5. **Dado** a cena em jogo, **quando** o mestre tenta apagá-la, **então** é orientado a colocar outra em jogo antes.

### Casos de borda

- **Envio interrompido:** se a conexão cair ou o servidor fechar no meio do envio, nenhuma cena incompleta aparece na lista.
- **Disco cheio:** o mestre é avisado, e as cenas existentes não mudam.
- **Imagem menor que o JSON diz, na mesma proporção:** é aceita, com as posições ajustadas e um aviso de que o mapa terá menos detalhe.
- **Imagem de outra proporção:** o mestre é avisado de que ela pode ser de outro mapa e pode cancelar.
- **JSON que aponta para uma imagem:** o VTT não busca o arquivo. O mestre envia a imagem.
- **JSON com margem ou deslocamento:** as posições são corrigidas para coincidir com o desenho.
- **Itens fora do mapa:** a parte da parede que passa da borda é cortada. Luzes e paredes totalmente fora são ignoradas e contadas no resumo.
- **Parede sem comprimento ou luz sem alcance:** é ignorada e contada no resumo.
- **Arquivo com informação desconhecida:** ela é ignorada, sem impedir a importação. Se faltar uma informação essencial, a mensagem diz qual.
- **Arquivo de outro tipo com extensão trocada:** é recusado pelo conteúdo, e não pela extensão.
- **Medida em outra unidade:** pés viram metros, com 5 pés iguais a 1,5 metro. Se a unidade não for reconhecida, vale 1,5 metro por quadrado, e o resumo avisa.
- **Quadrados cortados pela borda:** aparecem na imagem, mas não recebem tokens.
- **Duas pessoas na mesma porta:** vale a ordem de chegada ao servidor, e todos terminam vendo o mesmo estado.
- **Porta fechada com um token no vão:** ela fecha, e o token fica no quadrado em que está.
- **Porta que sai da vista do jogador:** o ícone some da tela dele.
- **Nome repetido:** duas cenas podem ter o mesmo nome, e o mestre as distingue pela miniatura.
- **Troca durante uma ação:** um movimento ou clique em porta que chega depois da troca é recusado e não mexe na cena nova.
- **Pouco espaço no ponto de chegada:** os tokens dividem o quadrado, como a spec 001 permite.
- **Apagar a cena onde ficaram tokens de jogadores:** eles não são apagados. Chegam pelo ponto marcado na próxima cena que os trouxer.
- **Imagem demorada para abrir:** o jogador vê "Abrindo a cena…". A próxima cena não é enviada antes da hora, porque isso a revelaria.
- **Imagem que falta no disco:** o mestre é avisado no cartão da cena, e a mesa continua abrindo. Isso pode acontecer ao restaurar um backup antigo, que hoje não guarda as imagens.
- **Um mundo já criado:** a cena atual vira a primeira da lista e continua em jogo, escura e com a visão ligada, sem perder nada.

## Requisitos

### Requisitos funcionais

**Importação**

- **FR-001**: O mestre DEVE poder criar uma cena com uma imagem e um JSON, com um arquivo Universal VTT ou só com uma imagem.
- **FR-002**: Todo envio DEVE passar por um resumo com a imagem, o grid e a quantidade de paredes, objetos que bloqueiam a visão, portas, janelas e luzes, antes de a cena ser criada.
- **FR-003**: O sistema DEVE informar tudo o que ignora ou muda do arquivo, com a quantidade, e as janelas com parede cheia encostada.
- **FR-004**: As posições DEVEM ser as do arquivo e coincidir com o desenho. O sistema NÃO PODE encaixar paredes, portas ou luzes no grid.
- **FR-005**: Cada trecho DEVE guardar em separado se bloqueia o movimento e se bloqueia a visão e a luz, como no arquivo.
- **FR-006**: O mestre DEVE poder deixar de fora, no resumo, as luzes e os objetos que bloqueiam a visão.
- **FR-007**: Uma importação recusada, cancelada ou interrompida NÃO PODE criar cena nem deixar arquivos.

**O que acontece com cada item do arquivo**

| Item | O que acontece |
| --- | --- |
| Trecho que bloqueia movimento e visão | Parede |
| Trecho que só bloqueia o movimento | Janela |
| Trecho que só bloqueia a visão | Bloqueia a visão e a luz, e deixa passar |
| Porta e porta secreta | Entram com o tipo e o estado do arquivo. Sem estado, entram fechadas |
| Bloqueio parcial ou só de um lado | Bloqueia por inteiro e dos dois lados, com aviso |
| Luz que atravessa paredes, pulsa ou tem formato de cone | Vira luz comum, parada e para todos os lados, com aviso |
| Luz ambiente colorida e escuridão intermediária | Ignoradas, com aviso |
| Imagem de primeiro plano, sons, bloqueio de som, anotações, tokens, desenhos e andares | Ignorados, com aviso quando existirem. O bloqueio de som dispensa o aviso, porque o VTT não tem sons |

**Portas e janelas**

- **FR-008**: Uma porta fechada ou trancada DEVE bloquear movimento, visão e luz, e uma aberta não bloqueia nada.
- **FR-009**: Uma janela DEVE bloquear o movimento e deixar passar a visão e a luz. Ela não abre.
- **FR-010**: O jogador DEVE poder abrir e fechar as portas comuns destrancadas que um token dele vê. Com a visão dos tokens desligada, DEVE poder usar todas as portas comuns destrancadas.
- **FR-011**: O mestre DEVE poder abrir, fechar, trancar e destrancar qualquer porta, inclusive as secretas. Só uma porta fechada pode ser trancada.
- **FR-012**: O mestre DEVE poder mudar o tipo de uma porta ou janela importada.
- **FR-013**: O servidor DEVE validar cada pedido de porta e recalcular o que cada jogador vê.

**Imagem**

- **FR-014**: O sistema DEVE aceitar PNG, JPEG e WebP, conferidos pelo conteúdo, com até 100 MB e 8192 pixels de lado. Os limites valem também para a imagem de dentro do Universal VTT.
- **FR-015**: A recusa por tamanho DEVE dizer o limite, o valor do arquivo e, quando o grid é conhecido, quantos pixels por quadrado usar na nova exportação.
- **FR-016**: A partir de 20 MB, o sistema DEVE avisar que a cena pode demorar para abrir.

**Grid**

- **FR-017**: Em uma cena criada só com a imagem, o mestre DEVE poder definir o tamanho e o deslocamento do grid, com prévia imediata.
- **FR-018**: Em uma cena importada com dados, o grid DEVE vir do arquivo e não pode ser redimensionado, para não separar as paredes do desenho.
- **FR-019**: O mapa DEVE ter de 1 a 200 quadrados de cada lado, como hoje.
- **FR-020**: A medida do quadrado DEVE vir do arquivo ou, sem ela, começar em 1,5 metro. O mestre DEVE poder mudá-la.
- **FR-021**: As linhas do grid DEVEM usar a cor e a opacidade do arquivo, e o mestre DEVE poder escondê-las.

**Luz e visão**

- **FR-022**: Cada cena DEVE ser clara ou escura. A claridade inicial é clara se a cena não receber luzes, porque o arquivo não as tem ou porque o mestre as deixou de fora, mesmo que o arquivo diga que ela é escura. Se receber luzes, vale o arquivo, quando ele informa a claridade. Sem isso, é escura. No JSON, a iluminação global ligada indica cena clara, e a desligada, cena escura, qualquer que seja o valor da escuridão. O mestre DEVE poder mudá-la.
- **FR-023**: Na cena clara, o jogador vê tudo o que está na linha de visão dos tokens dele. Na escura, só o que também está iluminado, como na spec 001.
- **FR-024**: As luzes DEVEM entrar acesas, com nome, posição, alcance de luz normal, alcance total, cor e intensidade do arquivo. Uma cor com intensidade 0 não aparece. As luzes DEVEM poder ser apagadas pela ferramenta Luzes da spec 002.
- **FR-025**: Cada cena DEVE ter a opção "Visão dos tokens", ligada no início. Desligada, todos veem o mapa inteiro e todos os tokens, sem escuridão.
- **FR-026**: Se uma cena com a visão ligada for clara e não tiver paredes, o sistema DEVE avisar o mestre de que os jogadores com token nela verão o mapa inteiro. O aviso DEVE aparecer no resumo, antes de a cena entrar em jogo e antes de uma cena em jogo ficar assim.

**Cenas**

- **FR-027**: O mestre DEVE ver todas as cenas na aba Cenas, conforme o [desenho aprovado](../002-layout-da-mesa/design.md), e poder criar, ajustar e apagar.
- **FR-028**: Exatamente uma cena DEVE estar em jogo, e o mestre DEVE poder abrir outra sem levar os jogadores.
- **FR-029**: Colocar uma cena em jogo DEVE ser uma ação própria, separada de abri-la.
- **FR-030**: Os tokens dos jogadores DEVEM acompanhar a troca, com o mesmo dono. Na primeira vez, chegam perto do ponto marcado. Ao voltar, reaparecem onde estavam naquela cena. Os tokens do mestre ficam na cena deles.
- **FR-031**: Cada cena DEVE ter a opção "Trazer os tokens dos jogadores", ligada no início. Ao desligar a visão dos tokens na criação, ela começa desligada. Cada token DEVE estar em uma única cena por vez.
- **FR-032**: A cena em jogo NÃO PODE ser apagada.
- **FR-033**: O sistema DEVE guardar as cenas, a que está em jogo, o estado das portas e das luzes e a posição dos tokens em cada uma, e restaurá-los ao reiniciar.

**Permissões e informação escondida**

- **FR-034**: Somente o mestre DEVE enviar, abrir, ajustar, apagar e colocar cenas em jogo, e o servidor DEVE conferir isso em cada pedido.
- **FR-035**: O servidor DEVE enviar ao jogador somente o que a tabela da [E1](#o-que-o-jogador-recebe-e1) permite.
- **FR-036**: O sistema NÃO PODE indicar ao jogador uma porta secreta, nem que uma porta está trancada antes de ele tentar abri-la.
- **FR-037**: A recusa de uma porta secreta, inexistente ou fora da vista DEVE ser igual nos três casos.
- **FR-038**: Nenhum jogador DEVE receber uma cena criada pelo mestre antes que os FR-035 a FR-037 estejam prontos.

**Acesso**

- **FR-039**: Tudo DEVE funcionar só com o teclado e seguir as regras de contraste, foco e nomes de botões da spec 002. O estado de uma porta NÃO PODE ser mostrado só por cor.

### Entidades principais

- **Cena**: nome, imagem, tamanho em quadrados, grid, medida do quadrado, claridade, visão dos tokens, ponto de chegada, se traz os tokens dos jogadores, paredes, portas, janelas, luzes e tokens.
- **Grid**: tamanho do quadrado na imagem, deslocamento, cor, opacidade e se as linhas aparecem.
- **Parede**: segmento entre dois pontos, que bloqueia o movimento, a visão ou os dois.
- **Porta**: parede que abre. Tem tipo (comum ou secreta) e estado (aberta, fechada ou trancada).
- **Janela**: parede que só bloqueia o movimento.
- **Luz**: a da spec 001, com cor e intensidade.
- **Cena em jogo**: a única que os jogadores veem.
- **Resumo da importação**: o que será criado, mudado e ignorado. Existe só até o mestre confirmar ou cancelar.

## Critérios de sucesso

- **SC-001**: O mestre importa um mapa e o coloca em jogo em menos de 1 minuto, sem ajuda e sem contar o envio.
- **SC-002**: O mapa enviado pelo dono é importado com 50 × 48 quadrados, 296 paredes, 52 janelas, 15 portas e 25 luzes, e todas as portas dão passagem quando abertas.
- **SC-003**: Em um arquivo real de cada formato, paredes, portas, janelas e luzes ficam a até um décimo de quadrado da posição do arquivo.
- **SC-004**: O mestre alinha o grid de uma imagem de 30 × 30 quadrados em menos de 2 minutos, com erro de até um décimo de quadrado em qualquer canto.
- **SC-005**: Em nenhum teste o navegador do jogador recebe algo que os FR-035 a FR-037 proíbem.
- **SC-006**: Em rede local, 95% dos movimentos e das aberturas de porta aparecem para os demais em até 200 ms, com 1 mestre e 5 jogadores em um mapa de 8192 pixels de lado.
- **SC-007**: Em rede local, 95% das trocas de cena mostram o mapa aos jogadores em até 5 segundos.
- **SC-008**: As metas de quadros e memória da spec 001 (SC-004 e SC-007) continuam atendidas em um mapa com 1.000 trechos de parede e 50 luzes. A medição em um computador de 8 GB continua pendente, como na spec 001.
- **SC-009**: Após 10 trocas de cena e um reinício, todos os tokens têm o dono e a posição esperados, e todas as portas, o estado esperado.

## Fora desta spec

- Desenhar, mover ou apagar paredes e luzes no VTT. Os erros do arquivo são corrigidos no programa de mapas. A ferramenta Paredes terá a própria spec.
- Cenas exportadas pelo próprio Foundry com campos diferentes dos descritos em [Imagem com JSON](#imagem-com-json).
- Criar tokens. Até existir essa função, uma cena nova tem só os tokens dos jogadores, e o mestre não consegue colocar monstros nela.
- Trocar a imagem de uma cena pronta ou importar de novo por cima dela. O mestre cria outra cena.
- Chaves, testes de Percepção ou de Arrombamento e dano em portas. São regras de PF1e.
- Sons, inclusive os de portas, anotações e áreas especiais.
- Janela que só deixa ver de perto, parede de um lado só e bloqueio parcial, que o Foundry tem.
- Mapas animados, com vários andares ou com grid hexagonal, e tokens fora dos quadrados.
- Memória das áreas já exploradas (névoa de guerra). O jogador vê só o que os tokens dele veem agora.
- Escuridão intermediária na cena toda, visão na penumbra e visão no escuro.
- Pastas e busca na lista de cenas.

## Premissas

- O mestre tem o direito de usar os mapas que envia. Eles ficam só na máquina dele e não entram no repositório.
- O mapa enviado pelo dono não entra no repositório, que é público, sem a permissão dele. Os testes automáticos usam arquivos feitos para o projeto, com a mesma estrutura.
- O layout da spec 002 está pronto antes da implementação desta.
- A exceção ao princípio IV da spec 002 continua valendo para a cena de exemplo até esta spec ser implementada.
- Enviar só a parte visível do mapa dá mais trabalho ao servidor a cada movimento. O plano deve medir isso cedo, antes das telas.

## Esclarecimentos

### 2026-12-23

- **Como os mapas devem funcionar?** Como no Foundry, com o envio da imagem e do JSON.
- **De quais programas vêm os mapas?** De programas como Dungeondraft, Wonderdraft e Dungeon Alchemist.

### 2027-01-02

- **O que o jogador pode receber?** Somente o que ele vê. Paredes e escuro bloqueiam a visão.
- **Quais formatos e limites?** Os do mapa enviado: uma imagem JPEG de 7500 × 7200 pixels e um JSON.
- **Portas e janelas ficam para depois?** Não. Entram nesta versão, como no Foundry.
- **Como mostrar um mapa de região?** Com a opção do Foundry que desliga a visão dos tokens, na configuração da cena.
- **O mestre prepara uma cena sem levar os jogadores?** Sim.
- **Os tokens dos jogadores vão junto na troca?** Sim.
- **A cena começa clara ou escura?** Conforme a sugestão: escura se receber luzes, clara se não receber.
- **Como tratar as luzes?** Do modo mais fiel possível ao arquivo.
- **Aceitar também o Universal VTT e a imagem sozinha?** Sim.
- **Quais os limites da imagem?** PNG, JPEG ou WebP, até 100 MB e 8192 pixels de lado.
- **Se o arquivo trouxer luzes e disser se a cena é clara ou escura, vale o arquivo?** Sim, e o mestre pode mudar.
- **O mestre pode apagar paredes no VTT?** Não nesta spec. Fica para a da ferramenta Paredes.

[dd-api]: https://megasploot.github.io/DungeondraftModdingAPI/reference/Exporter
[dd-quality]: https://dungeondraft-encyclopaedia.gitbook.io/guide/final-steps/exporting-your-map/quality-settings
[dd-portal]: https://dungeondraft-encyclopaedia.gitbook.io/guide/all-the-tools/design-tab/portal-tool
[da-foundry]: https://www.dungeonalchemist.com/import-to-foundry
[da-v14]: https://www.dungeonalchemist.com/import-to-foundry-v14
[roll20-uvtt]: https://help.roll20.net/hc/en-us/articles/41643201127831-Universal-Virtual-Tabletop-UVTT-Support
[wd-guide]: https://github.com/Megasploot/Wonderdraft/wiki/Quick-Guide
[arkenforge]: https://arkenforge.com/universal-vtt-files/?v=3a1ed7090bfa
[uvtt-wiki]: https://github-wiki-see.page/m/Imagix/uvtt2fgu/wiki/Dungeondraft-.dd2vtt-file-format
[uvtt-sample]: https://raw.githubusercontent.com/Imagix/uvtt2fgu/main/exampleMaps/sampleMap.dd2vtt
[fvtt-walls]: https://foundryvtt.com/article/walls/
[fvtt-light]: https://foundryvtt.com/article/lighting/
