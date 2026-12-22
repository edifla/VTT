# Constituição do VTT

Princípios que toda spec, plano, tarefa e pull request deve respeitar.

## Princípios

### I. PF1e primeiro, multi-sistema depois

O núcleo (rede, mapa, tokens, chat) NÃO PODE conter regras de Pathfinder 1e. Elas ficam em um módulo de sistema separado, que o núcleo usa por um contrato.

**Por quê:** outros sistemas estão previstos para depois da v1, e separar mais tarde custaria uma reescrita.

### II. Paridade com o Foundry é o piso

Onde o Foundry e o sistema pf1 já resolvem bem um problema, o comportamento padrão DEVE ser equivalente. A inovação fica nos diferenciais: criador visual, retrato que muda com o equipamento, desenho no VTT e Juiz de Regras.

**Por quê:** o mestre que vem do Foundry não deve perder o que já tinha.

### III. Spec antes do código

Nenhum código de funcionalidade começa sem spec aprovada. Mudança de comportamento DEVE atualizar a spec antes ou no mesmo pull request.

**Por quê:** a spec é a referência comum entre quem decide, quem revisa e o agente que implementa.

### IV. O servidor é a autoridade

O servidor DEVE validar toda ação e calcular todo resultado de regra. O cliente apenas pede e exibe. Informação que um jogador não pode ver NÃO PODE ser enviada ao cliente dele, mesmo que a interface a esconda.

**Por quê:** qualquer jogador consegue inspecionar o que o navegador recebe.

### V. Testes obrigatórios

Todo código DEVE ter testes automatizados, com cobertura mínima de 80%. Cada regra de PF1e automatizada DEVE ter um teste com um exemplo do livro e o resultado esperado.

**Por quê:** o PF1e tem muitas exceções, e um erro de cálculo passa despercebido durante o jogo.

### VI. Tipagem estrita de ponta a ponta

Todo o código DEVE ser TypeScript em modo estrito. Os contratos entre servidor e cliente DEVEM ter uma única definição compartilhada.

**Por quê:** servidor e cliente evoluem juntos, e a divergência entre eles deve aparecer na compilação.

### VII. IA opcional e restrita ao mestre

Recursos de IA DEVEM ser exclusivos do mestre, ter limite de gasto e poder ficar desligados. O VTT DEVE funcionar por completo sem eles.

**Por quê:** cada consulta tem custo, e a mesa não pode depender de um serviço externo.

### VIII. Transparência com o usuário

Limitações e falhas DEVEM ser avisadas na interface, em linguagem simples e no momento em que importam.

**Por quê:** o jogador precisa saber antes de confirmar, por exemplo, que um desenho livre não muda com o equipamento.

## Restrições

- **Execução:** o servidor roda na máquina do mestre, e os jogadores usam apenas o navegador.
- **Dados:** ficam na máquina do mestre. Nada é enviado a terceiros, exceto as perguntas que o mestre faz ao Juiz de Regras.
- **Conteúdo:** só entra material de PF1e sob a OGL 1.0a, com os avisos exigidos. Código do sistema pf1 do Foundry (GPLv3) não é copiado.
- **Arte:** cada arquivo tem a licença e o crédito registrados.
- **Segredos:** nunca entram no repositório.

## Fluxo de desenvolvimento

1. **Spec:** o quê e por quê, sem decisões de tecnologia.
2. **Esclarecimento:** dúvidas resolvidas e registradas na spec.
3. **Plano:** decisões técnicas, dados e contratos, com a verificação desta constituição.
4. **Tarefas:** itens pequenos e testáveis, cada um com sua issue no Jira.
5. **Implementação:** um branch e um pull request por issue.

As regras de código, testes e estrutura estão em [AGENTS.md](../../AGENTS.md).

## Governança

- Esta constituição prevalece sobre as demais regras do repositório.
- Todo plano DEVE registrar como atende aos princípios. Uma exceção precisa de justificativa escrita no plano e da aprovação do dono do projeto.
- Mudanças são feitas por pull request, com o motivo na descrição.
- A versão segue o versionamento semântico: maior para princípio removido ou redefinido, menor para princípio novo e correção para ajuste de texto.

**Versão**: 1.0.0 | **Ratificada**: 2026-12-22 | **Última alteração**: 2026-12-22
