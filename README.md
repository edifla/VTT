# VTT

Mesa virtual (virtual tabletop) self-hosted, feita para **Pathfinder 1e**. O mestre roda o servidor na própria máquina e os jogadores entram pelo navegador, no mesmo modelo do Foundry VTT.

> **Status: em desenvolvimento.** A base do projeto já roda, mas ainda não há mesa para jogar. Tudo o que está descrito abaixo é o escopo planejado da v1.

## Sumário

- [Diferenciais](#diferenciais)
- [Como executar](#como-executar)
- [Escopo da v1](#escopo-da-v1)
- [Funcionalidades](#funcionalidades)
- [Arquitetura](#arquitetura)
- [Stack](#stack)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como o projeto é desenvolvido](#como-o-projeto-é-desenvolvido)
- [Roadmap](#roadmap)
- [Princípios](#princípios)
- [Licenças e conteúdo de terceiros](#licenças-e-conteúdo-de-terceiros)

## Diferenciais

- **Criador de personagem visual.** O jogador monta o personagem pela própria ficha, em um assistente passo a passo inspirado em Baldur's Gate 3, com o retrato atualizado a cada escolha.
- **Retrato que muda com o equipamento.** Equipou um cajado, o retrato e o token ganham um cajado.
- **Desenho à mão dentro do VTT.** O jogador pode desenhar o personagem sobre um gabarito e manter a troca visual de equipamento.
- **Luz, visão e névoa nativas.** Sem depender de módulos que conflitam entre si.
- **Juiz de Regras.** Assistente de regras de PF1e com IA, opcional e exclusivo do mestre.

## Como executar

Requer [Node.js](https://nodejs.org) 26 ou mais recente.

```bash
npm ci
npm run build
npm start
```

Depois, abra `http://localhost:3000`. Para usar outra porta, copie `.env.example` para `.env` e altere `PORT`.

No primeiro início, o terminal mostra um endereço com um código de uso único para definir a senha do mestre. Ele só funciona no computador do servidor e muda a cada início, até a senha ser definida. Depois de entrar, cadastre os jogadores, que acessam pelo endereço da sua máquina na rede.

Sem HTTPS, as senhas trafegam sem criptografia. Para jogar fora da rede local, use uma VPN ou um túnel com HTTPS.

O mundo fica na pasta `worlds`, criada no primeiro início com uma cena de exemplo. Para guardá-lo em outro lugar, altere `WORLDS_PATH` no `.env`.

A cada início, o servidor copia o mundo para `worlds/default/backups` e mantém as 10 cópias mais recentes. Se um arquivo estiver corrompido, ou se `world.json` ou `scene.json` faltar, o servidor não inicia, não altera nada e mostra qual arquivo copiar da cópia mais recente que o contém. Copie só esse arquivo: os outros estão mais atualizados do que a cópia. Se nenhuma cópia tiver o arquivo, a mensagem explica o que fazer.

| Comando | Uso |
| --- | --- |
| `npm run dev` | Desenvolvimento, com atualização automática, em `http://localhost:5173` |
| `npm run lint` | Verifica os padrões de código |
| `npm run typecheck` | Verifica os tipos |
| `npm test` | Testes de unidade e integração, com cobertura |
| `npm run test:e2e` | Testes no navegador; antes do primeiro uso, rode `npx playwright install chromium` |
| `npm run benchmark` | Mede quadros por segundo e memória da iluminação; abre o Google Chrome por cerca de 1 minuto |

## Escopo da v1

A v1 entrega todos os recursos idealizados em estado minimamente funcional. As versões seguintes refinam e ampliam.

| Área | Na v1 | Depois |
| --- | --- | --- |
| Sistemas | Pathfinder 1e | Outros sistemas, via módulo |
| Visual do personagem | 2D em camadas | 3D |
| Desenho à mão | Guiado (muda com o equipamento) e livre (estático) | Conversão de desenho livre em camadas |
| Mapa | Grid quadrado, paredes, portas, luz, visão, névoa | Grid hexagonal, mapas animados, efeitos |
| Regras | Automação no nível do sistema pf1 do Foundry | Ajustes finos e regras da casa |
| IA | Juiz de Regras, só para o mestre | A definir |
| Execução | Servidor local do mestre | Hospedagem |

**Fora da v1:** hospedagem em nuvem, marketplace, módulos de terceiros, voz e vídeo, app mobile nativo.

## Funcionalidades

### Ficha e criador de personagem

- Raça, aparência, classe, atributos, perícias, talentos, magias, equipamento e histórico em um único fluxo.
- Pré-requisitos validados, com o motivo quando uma opção não está disponível.
- CA, salvamentos, BAB, CMB/CMD, perícias e carga calculados, mostrando a origem de cada bônus.
- Subida de nível pelo mesmo assistente.

### Retrato em camadas (paper doll)

O retrato é de corpo inteiro, da cabeça aos pés, para mostrar todos os slots de equipamento. Cada item equipado acrescenta uma camada.

| Modo de retrato | Muda com o equipamento? |
| --- | --- |
| Criador de personagem | Sim |
| Desenho guiado, sobre o gabarito | Sim |
| Desenho livre ou imagem enviada | Não; a interface avisa antes de confirmar |

### Tokens

- Arrastar a ficha para o mapa cria um token redondo, com o retrato recortado no rosto.
- Tamanho conforme a categoria da criatura, barra de PV e indicadores de condição.
- Barra de ações com ataques, magias e habilidades.

### Mapa

- Grid quadrado com a contagem de diagonais do PF1e.
- Paredes, janelas e portas abertas, fechadas, trancadas ou secretas.
- Fontes de luz com raio normal e penumbra.
- Visão por criatura: normal, na penumbra e no escuro.
- Névoa de guerra, régua e templates de área.

### Regras e automação de PF1e

- Rolagens com modificadores detalhados, ameaça e confirmação de crítico.
- Ataques iterativos, duas armas, tipos de dano, redução de dano e resistências.
- Buffs e condições com duração em rodadas.
- Iniciativa, magias, descanso e compêndio com conteúdo aberto.

### Juiz de Regras (só para o mestre)

- Perguntas livres sobre regras, com a fonte citada na resposta.
- Limite de gasto por sessão e cache de perguntas repetidas.
- Opcional: sem chave de API, o VTT funciona normalmente.

## Arquitetura

```mermaid
flowchart TB
    J["Cliente do jogador<br/>navegador"] <-->|WebSocket| S
    G["Cliente do mestre<br/>navegador"] <-->|WebSocket| S
    subgraph S["Servidor Node.js na máquina do mestre"]
        N["Núcleo<br/>salas, permissões, sincronização"]
        P["Sistema PF1e<br/>regras e compêndio"]
        D["Dados locais<br/>JSON por mundo"]
        N --- P
        N --- D
    end
    S -->|só a pedido do mestre| R["Juiz de Regras<br/>servidor MCP"]
```

- O **servidor é a autoridade**: valida toda ação, e o cliente nunca decide o resultado de uma regra.
- O **núcleo não conhece PF1e**: as regras ficam em um módulo de sistema, o que permite adicionar outros sistemas depois.
- O **acesso a dados é isolado** em uma camada de repositório, para permitir trocar JSON por SQLite se for preciso.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Linguagem | TypeScript estrito, em monorepo |
| Servidor | Node.js com WebSocket |
| Interface | React com Tailwind CSS |
| Mapa, luz e visão | PixiJS (WebGL) |
| Dados | Arquivos JSON por mundo, com gravação atômica e backup |
| Testes | Vitest e Playwright, com cobertura mínima de 80% |
| Regras com IA | RAG exposto como servidor MCP |

## Estrutura do repositório

Pastas que ainda não existem são criadas quando recebem o primeiro arquivo.

```text
.
├── .agents/           # regras e skills de desenvolvimento
├── .specify/          # constituição do projeto
├── backend/           # servidor Node.js: rotas, serviços e dados
├── frontend/          # aplicação React e mapa em PixiJS
├── packages/
│   ├── shared/        # tipos compartilhados
│   ├── geometry/      # cálculos de grid, paredes, luz e visão
│   ├── eslint-config/ # regras de lint
│   └── system-pf1e/   # regras e compêndio de PF1e
├── benchmark/         # medição de desempenho da iluminação
├── e2e/               # testes de ponta a ponta com Playwright
└── specs/             # uma pasta por funcionalidade: spec, plano e tarefas
```

O detalhe de cada pasta está em [folder-structure.md](.agents/rules/folder-structure.md).

## Como o projeto é desenvolvido

O projeto segue **Spec-Driven Development (SDD)** com o [GitHub Spec Kit](https://github.com/github/spec-kit). O repositório é a fonte da verdade, e o Jira acompanha a execução.

1. **Constituição:** princípios que valem para todo o projeto.
2. **Spec:** o quê e por quê, sem decisões de stack.
3. **Esclarecimento:** dúvidas resolvidas e registradas na spec.
4. **Plano:** decisões técnicas, modelos de dados e contratos.
5. **Tarefas:** itens pequenos e testáveis, cada um com sua issue no Jira.
6. **Implementação:** um branch e um pull request por issue.
7. **Revisão:** outro agente revisa o pull request, um terceiro corrige os achados, e o merge é automático após a aprovação. Dependem do dono do projeto as mudanças de spec, plano ou constituição, as que afrouxam regras e os pull requests de terceiros.

O nome do branch leva a chave do Jira, por exemplo `VTT-12-move-token`.

As regras de código, testes e estrutura estão em [AGENTS.md](AGENTS.md) e valem para pessoas e agentes de IA.

## Roadmap

Em andamento: [spec 001, mesa compartilhada](specs/001-mesa-compartilhada/spec.md), com [plano técnico](specs/001-mesa-compartilhada/plan.md) e [tarefas](specs/001-mesa-compartilhada/tasks.md).

Os épicos da v1 são acompanhados no [projeto VTT no Jira](https://fofitispet.atlassian.net/jira/software/projects/VTT/boards/34/backlog) (acesso restrito).

- [ ] **Núcleo e rede:** servidor, salas, permissões e sincronização
- [ ] **Mapa e cenas:** grid, paredes, luz, visão, névoa e áudio
- [ ] **Sistema PF1e:** modelo de dados, cálculos, rolagens e combate
- [ ] **Compêndio:** importação do conteúdo aberto e busca
- [ ] **Criador e ficha:** assistente, ficha e subida de nível
- [ ] **Paper doll:** camadas, slots e arte
- [ ] **Desenho:** editor, desenho guiado e upload
- [ ] **Tokens:** recorte circular, barras e ações
- [ ] **Juiz de Regras:** servidor MCP e painel do mestre

## Princípios

Resumo da [constituição do projeto](.specify/memory/constitution.md):

1. PF1e primeiro, multi-sistema depois.
2. Paridade com o Foundry é o piso; a inovação fica nos diferenciais.
3. Spec antes do código.
4. TypeScript estrito de ponta a ponta.
5. Toda regra automatizada tem um teste com um exemplo do livro.
6. O servidor do mestre é a autoridade.
7. Recursos de IA são opcionais e restritos ao mestre.
8. As limitações são avisadas na própria interface.

## Licenças e conteúdo de terceiros

- **Código:** licença ainda não definida.
- **Conteúdo de PF1e:** apenas material aberto sob a Open Game License 1.0a, distribuído com o texto da licença e os avisos exigidos por ela.
- **Sistema pf1 do Foundry:** serve como referência de comportamento. Seu código é GPLv3 e não é copiado aqui.
- **Arte:** a licença e o crédito de cada arquivo ficam registrados junto dele.
- **Fonte:** Alegreya Sans, da Huerta Tipográfica, sob a SIL Open Font License 1.1.

Projeto pessoal e não comercial, sem vínculo com a Paizo Inc., a Foundry Gaming LLC ou a Larian Studios. Pathfinder é marca registrada da Paizo Inc.
