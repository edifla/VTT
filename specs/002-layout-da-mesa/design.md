# Desenho 002: Layout da mesa

Desenho feito na VTT-35 com a skill Impeccable e aprovado pelo dono do projeto em 2027-01-01, exceto a ficha. A organização segue a do Foundry, sem copiar logotipo, ícones ou arte. Nomes, números e retratos são exemplos.

O [desenho interativo](https://claude.ai/artifact/XpEJmKtrJqudtAHbB2rp5r) é particular: só o dono o abre, até compartilhá-lo.

## Situação de cada parte

| Parte | Situação |
| --- | --- |
| Mapa, ferramentas, abas, lista "Na mesa", menu do token, janela de jogadores, Luzes e Ajustes | Entram na [spec 002](spec.md) |
| Chat e dados, combate, lista de personagens, cenas, Medir e Paredes | Só o desenho. Cada um terá a própria spec |
| Ficha | Substituída pelo [desenho 004](../004-ficha-do-personagem/design.md), aprovado em 2027-01-02 |

## Telas

### Mestre, com o combate aberto

![Mapa inteiro com ferramentas à esquerda e a ordem dos turnos à direita](images/mestre-combate.png)

### Jogador, com o chat aberto

![Mapa visto pelo jogador, com as mensagens à direita](images/jogador-chat.png)

### Jogador, com o combate aberto

![Ordem dos turnos com dois marcadores de "Desconhecido"](images/jogador-combate.png)

### Menu do token

![Menu do Goblin com a opção "Quem controla"](images/mestre-token.png)

### Cenas e cadastro de jogadores

![Janela de jogadores sobre o mapa e lista de cenas à direita](images/mestre-cenas-jogadores.png)

### Tela pequena

![Mestre em 1024 por 640, com o painel recolhido e a ferramenta Luzes](images/mestre-tela-pequena.png)

![Jogador em 1024 por 640, com o aviso de conexão perdida](images/jogador-sem-conexao.png)

### Lista de personagens e ficha

A lista vale como referência. A ficha desta imagem não vale mais: veja o [desenho 004](../004-ficha-do-personagem/design.md).

![Lista de personagens em pastas e janela da ficha](images/mestre-ficha.png)

## Decisões para as próximas specs

**Chat e dados**

- Cada mensagem é um cartão claro sobre o painel escuro, com o retrato e a cor de quem falou.
- O mestre fala em cartão amarelo. O que só o mestre vê fica em cartão lilás.
- A rolagem mostra a conta e destaca o total.
- Dados e campo de texto ficam fixos no final do painel.

**Combate**

- A lista de turnos ocupa toda a altura do painel, mesmo com poucos participantes. Quem está na vez aparece maior.
- "Próximo turno" e "Encerrar combate" ficam fixos no final. Encerrar pede confirmação.
- Na vez dele, o jogador vê "Encerrar meu turno".
- O jogador só vê a imagem de quem está à vista dele. Os demais aparecem como um marcador, "Desconhecido", sem nome, imagem, vida ou iniciativa.
- O servidor não envia ao jogador o nome, a imagem nem o identificador de quem está oculto, conforme o princípio IV da constituição. O marcador revela apenas que alguém age naquele ponto da ordem, por decisão do dono.
- Os personagens dos outros jogadores aparecem sempre, mesmo fora da vista. **A confirmar na spec de combate.**

**Personagens**

- A aba é só uma lista com retrato e nome, em pastas. Um clique abre a ficha.
- Dois cliques no token também abrem a ficha.

**Cenas**

- Cada cena é um cartão com a miniatura do mapa. A que está em jogo fica destacada.

## Aparência

- **Letras:** Alegreya Sans, já usada no projeto, e Alegreya Sans SC nos títulos. Números alinhados em altura e largura.
- **Ícones:** Phosphor Icons, de licença MIT. Os dados foram desenhados para o projeto.
- **Destaque:** o amarelo marca só a ação principal, o item ativo e quem está na vez.

| Uso | Cor |
| --- | --- |
| Painéis e botões | `#0d171b` |
| Topo e final dos painéis | `#111e23` |
| Título de janela | `#1b2d34` |
| Divisórias e contorno de painéis | `#2c444d` |
| Borda de campos de texto, mais clara do que nas imagens para ter contraste | `#6d8f96` |
| Texto e texto secundário | `#eef4f1` e `#a7bec2` |
| Destaque | `#f5bd4f` |
| Cartão de jogador, do mestre e privado | `#e9efed`, `#f4dca4` e `#c9cfe6` |
