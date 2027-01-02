# Desenho 004: Ficha do personagem

Desenho feito na VTT-43 com a skill Impeccable e aprovado pelo dono do projeto em 2027-01-02. Substitui a ficha desenhada na [spec 002](../002-layout-da-mesa/design.md). A spec da ficha ainda será escrita, e este desenho orienta o trabalho.

A organização segue a ficha do sistema pf1 do Foundry, sem copiar arte, ícones ou código. Ilara, a história, os números e os textos são exemplos.

O [desenho interativo](https://claude.ai/artifact/QBgALCx53NBsbrDSjCY2DN) é particular: só o dono o abre, até compartilhá-lo. Vale a página "Terceira rodada". As outras guardam as propostas anteriores, que não foram aprovadas.

## Telas

### Summary, no modo claro

![Ficha sobre o mapa, com o retrato de corpo inteiro, os 16 espaços de equipamento e as ações rápidas](images/claro-summary.png)

### Features, com uma descrição aberta

![Classe em destaque e lista de Class Features, com a descrição de Channel Energy aberta na própria linha](images/claro-features.png)

### Attributes

![Atributos, saves e AC em colunas que mostram a origem de cada bônus](images/claro-attributes.png)

### Combat, no modo escuro

![Ataques e Class Features na mesma lista, em cores escuras](images/escuro-combat.png)

### Inventory, no modo escuro

![Itens por tipo, com espaço, peso, quantidade e chave de equipar](images/escuro-inventory.png)

### Tela pequena, 1024 × 640

![Aba Summary no modo claro, com a ficha inteira à vista](images/claro-tela-pequena.png)

![Aba Spells no modo escuro, com a descrição de Detect Magic aberta](images/escuro-tela-pequena.png)

## O que fica visível e o que fica em abas

**Sempre visível**

- **Barra da janela:** nome, último resultado rolado, modo claro ou escuro, descansar e fechar.
- **Cabeçalho:** retrato redondo, nome, Gender, Alignment, Deity, Age, Height, Weight, raça, nível, classe, experiência e Speed.
- **Coluna da esquerda:** Hit Points com dano e cura, AC, Touch, Flat-footed, Initiative, os três saves e os seis atributos.
- **Rodapé:** Buffs e Conditions ativos, que podem ser encerrados ali.

**Em abas**

| Aba | Conteúdo |
| --- | --- |
| Summary | Retrato de corpo inteiro com os 16 espaços de equipamento, ataques, usos por dia e skills treinadas |
| Attributes | Atributos, saves, AC e manobras, com a origem de cada bônus |
| Combat | Ataques, Class Features, Spells e Consumables em uma lista só |
| Inventory | Dinheiro, carga e itens por tipo |
| Features | Classes, Class Features, Feats, Traits e Racial Traits |
| Skills | Todas as skills, com a origem de cada bônus |
| Buffs | Efeitos temporários e Conditions, com liga e desliga |
| Spells | Magias por nível, com o que falta conjurar |
| Biography | História do personagem |
| Notes | Anotações |

## Decisões

**Pedidas pelo dono**

- A ficha se aproxima da ficha do pf1: cabeçalho, abas no topo e listas em colunas.
- Os termos do Pathfinder ficam em inglês, como Feats, Traits e Spells. É uma exceção à regra de textos em português.
- A ficha tem modo claro, chamado Pergaminho, e modo escuro, chamado Carvão.
- As descrições do Pathfinder são longas e precisam de espaço para leitura.
- As ações não podem chamar atenção demais e precisam de separação clara entre si.
- A faixa de Buffs ativos permanece.

**Aprovadas junto com o desenho**

O dono aprovou o desenho sem comentar estes pontos um a um. Se algum incomodar, a spec da ficha pode mudá-lo.

- A descrição abre na própria linha, na largura da lista, e pode ser enviada ao chat.
- Nomes e descrições das regras aparecem em inglês, o idioma do conteúdo aberto. Comandos e avisos continuam em português, como "Conjurar" e "Descansar".
- Distâncias ficam em metros, como na mesa, e pesos, em quilos.
- O modo claro ou escuro vale só para a ficha. A mesa continua com as cores aprovadas na spec 002.
- Clicar em um nome abre a descrição. Nas skills, nos atributos e nos saves, o clique rola o dado.
- Cada valor mostra de onde vem o bônus.
- Equipar ou guardar um item muda o retrato e os números na hora.
- Clicar no retrato redondo leva ao retrato de corpo inteiro.

**Mantidas da VTT-43**

- A ficha abre em janela sobre o mapa, pela lista de personagens ou com dois cliques no token.
- Os 16 espaços são: Head, Headband, Eyes, Neck, Shoulders, Chest, Body, Armor, Belt, Wrists, Hands, Ring 1, Ring 2, Feet, Main hand e Off hand.

## A definir na spec da ficha

- Como criar, editar e excluir itens, magias, feats e traits. No desenho, esses botões só mostram um aviso.
- Como o jogador prepara magias e sobe de nível.
- A ficha de criaturas e de personagens de outras classes, como as que não conjuram.
- O que cada participante pode ver na ficha de outro personagem.

## Aparência

- **Janela:** até 960 × 708. Em telas menores, ocupa o espaço entre as ferramentas e as abas da mesa, e as listas rolam por dentro.
- **Letras e ícones:** os mesmos da mesa, Alegreya Sans, Alegreya Sans SC e Phosphor Icons. O ícone de anel e o retrato foram desenhados para o projeto.
- **Botões:** só contorno. A cor de destaque marca a aba aberta, o que está ligado e a ação principal.
- **Contraste:** nas telas desenhadas, uma verificação automática não encontrou texto abaixo de 4,5:1.

| Uso | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#f4efe4` | `#1c1c1e` |
| Coluna da esquerda | `#eae2d2` | `#232326` |
| Barra da janela | `#5a2226` | `#2c2c30` |
| Cabeçalho de grupo, etiquetas e caixas de valor | `#e4dac6` | `#29292d` |
| Item sob o mouse | `#dacdb3` | `#36363b` |
| Divisórias | `#d3c7ae` | `#37373c` |
| Contorno de campos | `#857456` | `#7c7c84` |
| Texto e texto secundário | `#2a211a` e `#625440` | `#f1efea` e `#b9b6af` |
| Destaque e texto sobre ele | `#8c2b30` e `#fffaf0` | `#f5bd4f` e `#1c1c1e` |
| Hit Points, e abaixo da metade | `#4d8a50` e `#b8483a` | `#6fa873` e `#dd7466` |
| Hit Points temporários | `#3b78b0` | `#78aee0` |
